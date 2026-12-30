import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { API_URL } from '@/shared/api'
import { createTestStore } from '@/shared/lib/test/render'
import { listTutors, setTutorApproved } from '@/shared/mocks/db'
import { setDevRole } from '@/shared/mocks/dev-role'
import { server } from '@/shared/mocks/server'

import { tutorApi } from './tutor-api'

const { approveTutor, getMyTutorProfile, getPendingTutors, getTutor, getTutors, updateMyTutorProfile } = tutorApi.endpoints
const changes = { id: 1, pricePerHourTiyin: 17_500_000, bio: 'Yangi bio. '.repeat(6).trim() }

/** Subscribed queries, like mounted pages. */
async function setup() {
  const store = createTestStore()
  await Promise.all([
    store.dispatch(getMyTutorProfile.initiate()),
    store.dispatch(getTutor.initiate(1)),
    store.dispatch(getTutors.initiate({ page: 1 })),
  ])
  const prices = () => [
    getMyTutorProfile.select()(store.getState()).data?.pricePerHourTiyin,
    getTutor.select(1)(store.getState()).data?.pricePerHourTiyin,
    getTutors.select({ page: 1 })(store.getState()).data?.items.find(({ id }) => id === 1)?.pricePerHourTiyin,
  ]
  expect(prices()).toEqual([15_000_000, 15_000_000, 15_000_000])
  return { store, prices }
}

describe('updateMyTutorProfile', () => {
  beforeEach(() => setDevRole('tutor'))

  it('refetches the own profile, the public tutor and the catalog with the new price', async () => {
    const { store, prices } = await setup()

    await store.dispatch(updateMyTutorProfile.initiate(changes)).unwrap()

    await vi.waitFor(() => expect(prices()).toEqual([17_500_000, 17_500_000, 17_500_000]))
  })

  it('refetches after an error as well: the change may have been saved', async () => {
    const { store, prices } = await setup()
    server.use(
      http.patch(`${API_URL}/tutors/me`, async ({ request }) => {
        // Saved, but the answer is lost.
        server.resetHandlers()
        await fetch(request.url, { method: 'PATCH', body: await request.text() })
        return HttpResponse.error()
      }),
    )

    const { error } = await store.dispatch(updateMyTutorProfile.initiate(changes))

    expect(error).toBeDefined()
    await vi.waitFor(() => expect(prices()).toEqual([17_500_000, 17_500_000, 17_500_000]))
  })

  it('sends only the price and the bio', async () => {
    let body: unknown
    server.use(
      http.patch(`${API_URL}/tutors/me`, async ({ request }) => {
        body = await request.json()
        return HttpResponse.json({})
      }),
    )
    await createTestStore().dispatch(updateMyTutorProfile.initiate(changes))

    expect(body).toEqual({ pricePerHourTiyin: changes.pricePerHourTiyin, bio: changes.bio })
  })
})

describe('approveTutor', () => {
  const PENDING_ID = 17
  const pendingArgs = { page: 1, limit: 20 }
  const publicArgs = { page: 1, limit: 100 }

  /** Subscribed queries, like the admin page and a visited catalog. */
  async function setupAdmin() {
    const store = createTestStore()
    await Promise.all([
      store.dispatch(getPendingTutors.initiate(pendingArgs)),
      store.dispatch(getTutors.initiate(publicArgs)),
      store.dispatch(getTutor.initiate(PENDING_ID)),
    ])
    const pending = () => getPendingTutors.select(pendingArgs)(store.getState()).data!
    const catalog = () => getTutors.select(publicArgs)(store.getState()).data!
    const profile = () => getTutor.select(PENDING_ID)(store.getState())
    return { store, pending, catalog, profile, ids: (list: { items: Array<{ id: number }> }) => list.items.map((t) => t.id) }
  }

  beforeEach(() => setDevRole('admin'))

  it('lists only unapproved tutors, oldest first; the public list has none of them', async () => {
    const { pending, catalog, ids } = await setupAdmin()

    expect(pending().total).toBeGreaterThanOrEqual(6)
    expect(pending().items.every((tutor) => !tutor.isApproved)).toBe(true)
    const dates = pending().items.map((tutor) => Date.parse(tutor.createdAt))
    expect(dates).toEqual(dates.toSorted((a, b) => a - b))
    expect(catalog().items.every((tutor) => tutor.isApproved)).toBe(true)
    expect(ids(catalog())).not.toContain(PENDING_ID)
  })

  it('moves the tutor from the pending list to the public one', async () => {
    const { store, pending, catalog, profile, ids } = await setupAdmin()
    expect(profile().error).toMatchObject({ status: 404 })

    const tutor = await store.dispatch(approveTutor.initiate(PENDING_ID)).unwrap()

    expect(tutor).toMatchObject({ id: PENDING_ID, isApproved: true })
    await vi.waitFor(() => {
      expect(ids(pending())).not.toContain(PENDING_ID)
      expect(ids(catalog())).toContain(PENDING_ID)
      expect(profile().data).toMatchObject({ id: PENDING_ID })
    })
  })

  it('refetches both lists after a 409 as well', async () => {
    const { store, pending, catalog, ids } = await setupAdmin()
    // Another admin approves while the page is open.
    setTutorApproved(PENDING_ID)
    expect(ids(pending())).toContain(PENDING_ID)

    const { error } = await store.dispatch(approveTutor.initiate(PENDING_ID))

    expect(error).toMatchObject({ status: 409, data: { error: 'Conflict', statusCode: 409 } })
    await vi.waitFor(() => {
      expect(ids(pending())).not.toContain(PENDING_ID)
      expect(ids(catalog())).toContain(PENDING_ID)
    })
  })

  it.each(['guest', 'student', 'tutor'] as const)('%s: 403 on both endpoints, nothing changes', async (role) => {
    setDevRole(role)
    const store = createTestStore()
    const list = await store.dispatch(getPendingTutors.initiate(pendingArgs))
    const { error } = await store.dispatch(approveTutor.initiate(PENDING_ID))

    expect(list.error).toMatchObject({ status: 403 })
    expect(error).toMatchObject({ status: 403 })
    expect(listTutors().find((tutor) => tutor.id === PENDING_ID)?.isApproved).toBe(false)
  })
})
