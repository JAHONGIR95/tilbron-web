import type { GetTutorsParams } from '@/entities/tutor'

/** Filters as the user sees them. Price is in soʻm (whole), never tiyin. */
export type TutorFilters = {
  subjectId?: number
  maxPriceSom?: number
}

export const FILTER_PARAMS = {
  subjectId: 'subjectId',
  /** In soʻm, so a shared link reads naturally: ?maxPrice=80000 */
  maxPrice: 'maxPrice',
  page: 'page',
} as const

/** Options of the "Maksimal narx" select, in soʻm. */
export const PRICE_PRESETS_SOM = [50_000, 80_000, 100_000, 150_000, 200_000] as const

const TIYIN_PER_SOM = 100

/**
 * soʻm → tiyin, integer only. Used for the API query (toTutorsQuery) and for
 * option labels, because formatMoney — the only allowed money formatter — takes tiyin.
 */
export function somToTiyin(som: number): number {
  return som * TIYIN_PER_SOM
}

function parsePositiveInt(value: string | null): number | undefined {
  if (value === null || !/^\d+$/.test(value)) return undefined
  const number = Number(value)
  return Number.isSafeInteger(number) && number > 0 ? number : undefined
}

/** Reads filters from the URL; invalid values are ignored. */
export function parseFilters(searchParams: URLSearchParams): TutorFilters {
  return {
    subjectId: parsePositiveInt(searchParams.get(FILTER_PARAMS.subjectId)),
    maxPriceSom: parsePositiveInt(searchParams.get(FILTER_PARAMS.maxPrice)),
  }
}

/** Reads ?page=; anything that is not a positive integer is page 1. */
export function parsePage(searchParams: URLSearchParams): number {
  return parsePositiveInt(searchParams.get(FILTER_PARAMS.page)) ?? 1
}

export function hasActiveFilters(filters: TutorFilters): boolean {
  return filters.subjectId !== undefined || filters.maxPriceSom !== undefined
}

/**
 * Writes filters into a copy of the search params. Any filter change resets
 * the page, so the user never lands on a page that no longer exists.
 */
export function applyFilters(searchParams: URLSearchParams, filters: TutorFilters): URLSearchParams {
  const next = new URLSearchParams(searchParams)
  const entries: Array<[string, number | undefined]> = [
    [FILTER_PARAMS.subjectId, filters.subjectId],
    [FILTER_PARAMS.maxPrice, filters.maxPriceSom],
  ]
  for (const [key, value] of entries) {
    if (value === undefined) next.delete(key)
    else next.set(key, String(value))
  }
  next.delete(FILTER_PARAMS.page)
  return next
}

/** Builds GET /tutors params. The only place the price filter becomes tiyin. */
export function toTutorsQuery(filters: TutorFilters, page: number, limit: number): GetTutorsParams {
  return {
    page,
    limit,
    subjectId: filters.subjectId,
    maxPrice: filters.maxPriceSom === undefined ? undefined : somToTiyin(filters.maxPriceSom),
  }
}
