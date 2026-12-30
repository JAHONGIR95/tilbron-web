import { delay, http, HttpResponse, type RequestHandler } from 'msw'

import { API_URL } from '@/shared/api'

import {
  type BookingSide,
  findAnyBooking,
  findBooking,
  getMyTutor,
  getStudent,
  insertBooking,
  listAllBookings,
  listFreeSlots,
  listMyBookings,
  listTutors,
  renameStudent,
  setBookingStatus,
  setTutorApproved,
  takeSlotByOther,
  updateMyTutor,
} from './db'
import { getDevRole } from './dev-role'
import { subjects } from './fixtures/subjects'
import { DEMO_TUTOR_ID } from './fixtures/tutors'
import { getScenario, type ScenarioKey, setScenario } from './scenarios'

// API mocks. They follow docs/TILBRON_BRIEF.md §5–6 exactly: field names,
// status codes and the error body { message, error, statusCode }.

const api = (path: string) => `${API_URL}${path}`

const SLOW_MS = 3_000
const isTest = import.meta.env.MODE === 'test'

/** 300–600 ms like a real server; none in tests. */
async function networkDelay(key: ScenarioKey) {
  if (isTest) return
  const extra = getScenario(key) === 'slow' ? SLOW_MS : 0
  await delay(300 + Math.round(Math.random() * 300) + extra)
}

function errorBody(statusCode: number, error: string, message: string) {
  return HttpResponse.json({ message, error, statusCode }, { status: statusCode })
}

export const serverError = () => errorBody(500, 'Internal Server Error', 'Serverda kutilmagan xatolik')
const notFound = (message: string) => errorBody(404, 'Not Found', message)
const badRequest = (message: string) => errorBody(400, 'Bad Request', message)
const forbidden = (message: string) => errorBody(403, 'Forbidden', message)
const conflict = (message: string) => errorBody(409, 'Conflict', message)

async function readBody(request: Request): Promise<Record<string, unknown>> {
  const body: unknown = await request.json().catch(() => null)
  return body && typeof body === 'object' ? (body as Record<string, unknown>) : {}
}

/** Undefined when absent, NaN when present but not a positive integer. */
function readInt(params: URLSearchParams, name: string): number | undefined {
  const raw = params.get(name)
  if (raw === null) return undefined
  return /^\d+$/.test(raw) && Number(raw) > 0 ? Number(raw) : Number.NaN
}

function readId(raw: string | readonly string[] | undefined): number | undefined {
  return typeof raw === 'string' && /^\d+$/.test(raw) ? Number(raw) : undefined
}

/** ?page and ?limit, or the 400 answer when they are wrong. */
function readPage(params: URLSearchParams) {
  const page = readInt(params, 'page') ?? 1
  const limit = readInt(params, 'limit') ?? 20
  for (const [name, value] of Object.entries({ page, limit })) {
    if (Number.isNaN(value)) return { error: badRequest(`${name} musbat butun son boʻlishi kerak`) }
  }
  if (limit > 100) return { error: badRequest('limit 100 dan oshmasligi kerak') }
  return { page, limit }
}

function paginated<T>(all: T[], { page, limit }: { page: number; limit: number }) {
  return HttpResponse.json({ items: all.slice((page - 1) * limit, page * limit), total: all.length, page, limit })
}

const isAdmin = () => getDevRole() === 'admin'
const LESSON_MS = 3_600_000

const BOOKING_STATUSES = ['pending', 'confirmed', 'completed', 'cancelled']

/** Until the session exists, everybody who is not a tutor is answered as the demo student. */
const bookingSide = (): BookingSide => (getDevRole() === 'tutor' ? 'tutor' : 'student')

/** The "tutorMe:unapproved" scenario turns the approval of the demo tutor off everywhere. */
const withScenario = (tutor: ReturnType<typeof getMyTutor>) =>
  tutor.id === DEMO_TUTOR_ID && getScenario('tutorMe') === 'unapproved' ? { ...tutor, isApproved: false } : tutor

const approvedTutors = () =>
  listTutors()
    .map(withScenario)
    .filter((tutor) => tutor.isApproved)

export const handlers: RequestHandler[] = [
  http.get(api('/subjects'), async () => {
    await networkDelay('subjects')
    const mode = getScenario('subjects')
    if (mode === 'error') return serverError()
    return HttpResponse.json(mode === 'empty' ? [] : subjects)
  }),

  http.get(api('/tutors'), async ({ request }) => {
    await networkDelay('tutors')
    const mode = getScenario('tutors')
    if (mode === 'error') return serverError()

    const params = new URL(request.url).searchParams
    const page = readInt(params, 'page') ?? 1
    const limit = readInt(params, 'limit') ?? 20
    const subjectId = readInt(params, 'subjectId')
    const maxPrice = readInt(params, 'maxPrice')
    for (const [name, value] of Object.entries({ page, limit, subjectId, maxPrice })) {
      if (Number.isNaN(value)) return badRequest(`${name} musbat butun son boʻlishi kerak`)
    }
    if (limit > 100) return badRequest('limit 100 dan oshmasligi kerak')

    const filtered =
      mode === 'empty'
        ? []
        : approvedTutors().filter(
            (tutor) =>
              (subjectId === undefined || tutor.subjectId === subjectId) &&
              (maxPrice === undefined || tutor.pricePerHourTiyin <= maxPrice),
          )
    const items = filtered.slice((page - 1) * limit, page * limit)

    return HttpResponse.json({ items, total: filtered.length, page, limit })
  }),

  // Before /tutors/:id, which would match "me" too.
  http.get(api('/tutors/me'), async () => {
    await networkDelay('tutorMe')
    if (getScenario('tutorMe') === 'error') return serverError()
    if (getDevRole() !== 'tutor') return forbidden('Faqat ustoz uchun')
    return HttpResponse.json(withScenario(getMyTutor()))
  }),

  http.patch(api('/tutors/me'), async ({ request }) => {
    await networkDelay('updateTutorMe')
    if (getScenario('updateTutorMe') === 'error') return serverError()
    if (getDevRole() !== 'tutor') return forbidden('Faqat ustoz uchun')

    const { pricePerHourTiyin, bio } = await readBody(request)
    const price = Number.isSafeInteger(pricePerHourTiyin) ? (pricePerHourTiyin as number) : 0
    if (price < 1_000_000 || price > 200_000_000) return badRequest('Narx 10 000–2 000 000 soʻm boʻlishi kerak')
    const text = typeof bio === 'string' ? bio.trim() : ''
    if (text.length < 50 || text.length > 500) return badRequest('Bio 50–500 ta belgidan iborat boʻlishi kerak')
    return HttpResponse.json(withScenario(updateMyTutor({ pricePerHourTiyin: price, bio: text })))
  }),

  http.get(api('/tutors/:id'), async ({ params }) => {
    await networkDelay('tutor')
    const mode = getScenario('tutor')
    if (mode === 'error') return serverError()

    const id = readId(params.id)
    const tutor = mode === 'notFound' || mode === 'empty' ? undefined : approvedTutors().find((t) => t.id === id)
    return tutor ? HttpResponse.json(tutor) : notFound('Ustoz topilmadi')
  }),

  http.get(api('/tutors/:id/slots'), async ({ params }) => {
    await networkDelay('slots')
    const mode = getScenario('slots')
    if (mode === 'error') return serverError()

    const id = readId(params.id)
    const tutor = approvedTutors().find((t) => t.id === id)
    if (!tutor || mode === 'notFound') return notFound('Ustoz topilmadi')
    return HttpResponse.json(mode === 'empty' ? [] : listFreeSlots(tutor.id))
  }),

  http.get(api('/admin/tutors'), async ({ request }) => {
    await networkDelay('pendingTutors')
    const mode = getScenario('pendingTutors')
    if (mode === 'error') return serverError()
    if (!isAdmin()) return forbidden('Faqat admin uchun')

    const params = new URL(request.url).searchParams
    const page = readPage(params)
    if (page.error) return page.error
    if (params.get('status') !== 'pending') return badRequest('status notoʻgʻri')

    const pending = listTutors()
      .map(withScenario)
      .filter((tutor) => !tutor.isApproved)
      .toSorted((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt))
    return paginated(mode === 'empty' ? [] : pending, page)
  }),

  http.post(api('/tutors/:id/approve'), async ({ params }) => {
    await networkDelay('approveTutor')
    const mode = getScenario('approveTutor')
    if (mode === 'error') return serverError()
    if (!isAdmin()) return forbidden('Faqat admin uchun')

    const id = readId(params.id)
    const tutor = listTutors()
      .map(withScenario)
      .find((t) => t.id === id)
    if (!tutor || mode === 'notFound') return notFound('Ustoz topilmadi')
    if (tutor.isApproved) return conflict('Ustoz allaqachon tasdiqlangan')

    // The demo tutor waits only because of the scenario: approving ends it.
    if (tutor.id === DEMO_TUTOR_ID) setScenario('tutorMe', 'default')
    const approved = setTutorApproved(tutor.id)
    // Another admin was faster: the tutor is approved, so the refetched list loses them.
    return mode === 'conflict' ? conflict('Ustoz allaqachon tasdiqlangan') : HttpResponse.json(approved)
  }),

  http.get(api('/bookings/me'), async ({ request }) => {
    await networkDelay('bookings')
    const mode = getScenario('bookings')
    if (mode === 'error') return serverError()

    const params = new URL(request.url).searchParams
    const page = readPage(params)
    if (page.error) return page.error

    const status = params.get('status')
    if (status !== null && !BOOKING_STATUSES.includes(status)) return badRequest('status notoʻgʻri')

    const all =
      mode === 'empty' ? [] : listMyBookings(bookingSide()).filter((b) => status === null || b.status === status)
    return paginated(all, page)
  }),

  http.get(api('/bookings'), async ({ request }) => {
    await networkDelay('adminBookings')
    const mode = getScenario('adminBookings')
    if (mode === 'error') return serverError()
    if (!isAdmin()) return forbidden('Faqat admin uchun')

    const params = new URL(request.url).searchParams
    const page = readPage(params)
    if (page.error) return page.error
    const status = params.get('status')
    if (status !== null && !BOOKING_STATUSES.includes(status)) return badRequest('status notoʻgʻri')

    const all = mode === 'empty' ? [] : listAllBookings().filter((b) => status === null || b.status === status)
    return paginated(all, page)
  }),

  http.post(api('/bookings'), async ({ request }) => {
    await networkDelay('createBooking')
    const mode = getScenario('createBooking')
    if (mode === 'error') return serverError()

    const { tutorId, startsAt } = await readBody(request)
    const tutor = approvedTutors().find((t) => t.id === tutorId)
    if (!tutor) return badRequest('Ustoz topilmadi')
    const time = typeof startsAt === 'string' ? Date.parse(startsAt) : Number.NaN
    if (Number.isNaN(time)) return badRequest('startsAt ISO sana boʻlishi kerak')
    if (time <= Date.now()) return badRequest('Vaqt kelajakda boʻlishi kerak')

    const iso = new Date(time).toISOString()
    if (mode === 'conflict') takeSlotByOther(tutor.id, iso)
    const free = listFreeSlots(tutor.id).some((slot) => slot.startsAt === iso)
    if (!free) return conflict('Bu vaqt band')
    return HttpResponse.json(insertBooking(tutor.id, iso), { status: 201 })
  }),

  http.post(api('/bookings/:id/confirm'), async ({ params }) => {
    await networkDelay('confirmBooking')
    const mode = getScenario('confirmBooking')
    if (mode === 'error') return serverError()
    if (getDevRole() !== 'tutor') return forbidden('Faqat ustoz uchun')

    const booking = findBooking(readId(params.id), 'tutor')
    if (!booking || mode === 'notFound') return notFound('Band qilish topilmadi')
    // The student was faster: the booking is cancelled, so the refetched list loses it.
    if (mode === 'conflict') setBookingStatus(booking.id, 'cancelled')
    if (mode === 'conflict' || booking.status !== 'pending') return conflict('Band qilish holati oʻzgargan')
    return HttpResponse.json(setBookingStatus(booking.id, 'confirmed'))
  }),

  http.post(api('/bookings/:id/cancel'), async ({ params }) => {
    await networkDelay('cancelBooking')
    const mode = getScenario('cancelBooking')
    if (mode === 'error') return serverError()

    const booking = findBooking(readId(params.id), bookingSide())
    if (!booking || mode === 'notFound') return notFound('Band qilish topilmadi')
    const active = booking.status === 'pending' || booking.status === 'confirmed'
    if (mode === 'conflict' || !active) return conflict('Band qilish holati oʻzgargan')
    return HttpResponse.json(setBookingStatus(booking.id, 'cancelled'))
  }),

  http.post(api('/bookings/:id/complete'), async ({ params }) => {
    await networkDelay('completeBooking')
    const mode = getScenario('completeBooking')
    if (mode === 'error') return serverError()
    if (!isAdmin()) return forbidden('Faqat admin uchun')

    const booking = findAnyBooking(readId(params.id))
    if (!booking || mode === 'notFound') return notFound('Band qilish topilmadi')
    // Another admin was faster: the lesson is completed, so the refetched list loses it.
    if (mode === 'conflict') setBookingStatus(booking.id, 'completed')
    if (mode === 'conflict' || booking.status !== 'confirmed') return conflict('Band qilish holati oʻzgargan')
    if (Date.parse(booking.startsAt) + LESSON_MS > Date.now()) return badRequest('Dars hali tugamagan')
    return HttpResponse.json(setBookingStatus(booking.id, 'completed'))
  }),

  http.get(api('/students/me'), async () => {
    await networkDelay('student')
    if (getScenario('student') === 'error') return serverError()
    return HttpResponse.json(getStudent())
  }),

  http.patch(api('/students/me'), async ({ request }) => {
    await networkDelay('updateStudent')
    if (getScenario('updateStudent') === 'error') return serverError()

    const { fullName } = await readBody(request)
    const name = typeof fullName === 'string' ? fullName.trim() : ''
    if (name.length < 2 || name.length > 100) return badRequest('Ism 2–100 ta belgidan iborat boʻlishi kerak')
    return HttpResponse.json(renameStudent(name))
  }),
]
