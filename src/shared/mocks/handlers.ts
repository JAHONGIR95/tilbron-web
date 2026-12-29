import { delay, http, HttpResponse, type RequestHandler } from 'msw'

import { API_URL } from '@/shared/api'

import { subjects } from './fixtures/subjects'
import { generateSlots } from './fixtures/slots'
import { TUTOR_IDS_WITHOUT_SLOTS, tutors } from './fixtures/tutors'
import { getScenario, type ScenarioKey } from './scenarios'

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

/** Undefined when absent, NaN when present but not a positive integer. */
function readInt(params: URLSearchParams, name: string): number | undefined {
  const raw = params.get(name)
  if (raw === null) return undefined
  return /^\d+$/.test(raw) && Number(raw) > 0 ? Number(raw) : Number.NaN
}

function readId(raw: string | readonly string[] | undefined): number | undefined {
  return typeof raw === 'string' && /^\d+$/.test(raw) ? Number(raw) : undefined
}

const approvedTutors = () => tutors.filter((tutor) => tutor.isApproved)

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
    if (mode === 'empty' || TUTOR_IDS_WITHOUT_SLOTS.has(tutor.id)) return HttpResponse.json([])
    return HttpResponse.json(generateSlots(tutor.id))
  }),
]
