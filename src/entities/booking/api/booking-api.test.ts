import { http, HttpResponse } from 'msw'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { API_URL, baseApi } from '@/shared/api'
import { createTestStore } from '@/shared/lib/test/render'
import { setDevRole } from '@/shared/mocks/dev-role'
import { server } from '@/shared/mocks/server'

import { bookingApi } from './booking-api'

const TUTOR_ID = 13

// entities may not import each other, so the slots query is declared here the
// way entities/tutor declares it: same URL, same tag.
const slotsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    testSlots: build.query<Array<{ startsAt: string }>, number>({
      query: (id) => `/tutors/${id}/slots`,
      providesTags: (_result, _error, id) => [{ type: 'Slot', id }],
    }),
  }),
})

async function setup() {
  const store = createTestStore()
  // Subscribed queries, like mounted pages.
  const slots = store.dispatch(slotsApi.endpoints.testSlots.initiate(TUTOR_ID))
  const otherSlots = store.dispatch(slotsApi.endpoints.testSlots.initiate(7))
  const list = store.dispatch(bookingApi.endpoints.getMyBookings.initiate({ page: 1, limit: 20 }))
  await Promise.all([slots, otherSlots, list])

  const read = {
    slots: () => slotsApi.endpoints.testSlots.select(TUTOR_ID)(store.getState()),
    otherSlots: () => slotsApi.endpoints.testSlots.select(7)(store.getState()),
    list: () => bookingApi.endpoints.getMyBookings.select({ page: 1, limit: 20 })(store.getState()),
  }
  return { store, read }
}

describe('bookingApi tags', () => {
  const requests: string[] = []
  const track = ({ request }: { request: Request }) => {
    requests.push(`${request.method} ${new URL(request.url).pathname}`)
  }
  afterEach(() => {
    server.events.removeAllListeners()
    requests.length = 0
  })

  it('returns bookings newest first with the tutor and the student joined', async () => {
    const { read } = await setup()
    const items = read.list().data!.items

    expect(items.length).toBeGreaterThanOrEqual(8)
    expect(new Set(items.map((b) => b.status))).toEqual(new Set(['pending', 'confirmed', 'completed', 'cancelled']))
    const times = items.map((b) => Date.parse(b.startsAt))
    expect(times).toEqual([...times].sort((a, b) => b - a))
    expect(items[0].tutor).toEqual({
      id: items[0].tutorId,
      fullName: expect.any(String),
      subjectId: expect.any(Number),
      pricePerHourTiyin: expect.any(Number),
    })
    expect(items[0].student).toEqual({ id: 3, fullName: 'Dilnoza Rahimova' })
  })

  it('createBooking refetches the list and the slots of that tutor, without the booked slot', async () => {
    const { store, read } = await setup()
    const { startsAt } = read.slots().data!.at(-1)!
    const total = read.list().data!.total
    server.events.on('request:start', track)

    const booking = await store
      .dispatch(bookingApi.endpoints.createBooking.initiate({ tutorId: TUTOR_ID, startsAt }))
      .unwrap()

    expect(booking).toMatchObject({ tutorId: TUTOR_ID, startsAt, status: 'pending' })
    await vi.waitFor(() => {
      expect(read.slots().data).not.toContainEqual({ startsAt })
      expect(read.list().data!.total).toBe(total + 1)
    })
    // Another tutor's slots are left alone.
    expect(requests).toContain('GET /tutors/13/slots')
    expect(requests).not.toContain('GET /tutors/7/slots')
  })

  it('refetches the slots after a 409 as well', async () => {
    const { store, read } = await setup()
    const { startsAt } = read.slots().data!.at(-1)!
    // Somebody else takes the slot while the page is open.
    await fetch(`${API_URL}/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tutorId: TUTOR_ID, startsAt }),
    })
    expect(read.slots().data).toContainEqual({ startsAt })

    const { error } = await store.dispatch(
      bookingApi.endpoints.createBooking.initiate({ tutorId: TUTOR_ID, startsAt }),
    )

    expect(error).toMatchObject({
      status: 409,
      data: { message: 'Bu vaqt band', error: 'Conflict', statusCode: 409 },
    })
    await vi.waitFor(() => expect(read.slots().data).not.toContainEqual({ startsAt }))
  })

  it('cancelBooking refetches the list and frees the slot', async () => {
    const { store, read } = await setup()
    const { startsAt } = read.slots().data!.at(-1)!
    const { id } = await store
      .dispatch(bookingApi.endpoints.createBooking.initiate({ tutorId: TUTOR_ID, startsAt }))
      .unwrap()
    await vi.waitFor(() => expect(read.slots().data).not.toContainEqual({ startsAt }))

    await store.dispatch(bookingApi.endpoints.cancelBooking.initiate({ id, tutorId: TUTOR_ID })).unwrap()

    await vi.waitFor(() => {
      expect(read.slots().data).toContainEqual({ startsAt })
      expect(read.list().data!.items.find((b) => b.id === id)?.status).toBe('cancelled')
    })
  })

  describe('as the tutor', () => {
    const DEMO_TUTOR_ID = 1

    async function setupTutor() {
      setDevRole('tutor')
      const store = createTestStore()
      const { getMyBookings } = bookingApi.endpoints
      const args = (status: 'pending' | 'confirmed') => ({ status, page: 1, limit: 20 })
      await Promise.all([
        store.dispatch(getMyBookings.initiate(args('pending'))),
        store.dispatch(getMyBookings.initiate(args('confirmed'))),
        store.dispatch(slotsApi.endpoints.testSlots.initiate(DEMO_TUTOR_ID)),
      ])
      const items = (status: 'pending' | 'confirmed') => getMyBookings.select(args(status))(store.getState()).data!.items
      const slots = () => slotsApi.endpoints.testSlots.select(DEMO_TUTOR_ID)(store.getState()).data
      return { store, items, slots }
    }

    it('filters by status and returns requests from several students', async () => {
      const { items } = await setupTutor()

      expect(items('pending').every((b) => b.status === 'pending' && b.tutorId === DEMO_TUTOR_ID)).toBe(true)
      expect(new Set(items('pending').map((b) => b.student.fullName))).toEqual(
        new Set(['Dilnoza Rahimova', 'Bekzod Olimov', 'Madina Qodirova']),
      )
      expect(items('confirmed')).toHaveLength(2)
    })

    it('confirmBooking moves the booking from one tab to the other', async () => {
      const { store, items } = await setupTutor()
      const { id } = items('pending')[0]

      const booking = await store.dispatch(bookingApi.endpoints.confirmBooking.initiate(id)).unwrap()

      expect(booking).toMatchObject({ id, status: 'confirmed' })
      await vi.waitFor(() => {
        expect(items('pending').map((b) => b.id)).not.toContain(id)
        expect(items('confirmed').map((b) => b.id)).toContain(id)
      })
    })

    it('refetches both tabs after a 409 as well', async () => {
      const { store, items } = await setupTutor()
      const { id } = items('pending')[0]
      // The student cancels while the page is open.
      await fetch(`${API_URL}/bookings/${id}/cancel`, { method: 'POST' })
      expect(items('pending').map((b) => b.id)).toContain(id)

      const { error } = await store.dispatch(bookingApi.endpoints.confirmBooking.initiate(id))

      expect(error).toMatchObject({ status: 409 })
      await vi.waitFor(() => expect(items('pending').map((b) => b.id)).not.toContain(id))
    })

    it('a cancel by the tutor frees the slot', async () => {
      const { store, items, slots } = await setupTutor()
      const { id, tutorId, startsAt } = items('confirmed')[0]
      expect(slots()).not.toContainEqual({ startsAt })

      await store.dispatch(bookingApi.endpoints.cancelBooking.initiate({ id, tutorId })).unwrap()

      await vi.waitFor(() => {
        expect(slots()).toContainEqual({ startsAt })
        expect(items('confirmed').map((b) => b.id)).not.toContain(id)
      })
    })
  })

  it('sends only tutorId and startsAt', async () => {
    let body: unknown
    server.use(
      http.post(`${API_URL}/bookings`, async ({ request }) => {
        body = await request.json()
        return HttpResponse.json({}, { status: 201 })
      }),
    )
    const store = createTestStore()
    const startsAt = '2030-01-20T05:00:00.000Z'
    await store.dispatch(bookingApi.endpoints.createBooking.initiate({ tutorId: 1, startsAt }))

    expect(body).toEqual({ tutorId: 1, startsAt })
  })
})
