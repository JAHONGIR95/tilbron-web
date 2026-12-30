import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { API_URL } from '@/shared/api'
import { createTestStore } from '@/shared/lib/test/render'
import { setDevRole } from '@/shared/mocks/dev-role'
import { server } from '@/shared/mocks/server'

import { tutorApi } from './tutor-api'

const { getMyTutorProfile, getTutor, getTutors, updateMyTutorProfile } = tutorApi.endpoints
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
