import { describe, expect, it } from 'vitest'

import { applyFilters, parseFilters, parsePage, toTutorsQuery } from './filters'

describe('tutor filters', () => {
  it('reads filters from the URL and ignores invalid values', () => {
    expect(parseFilters(new URLSearchParams('subjectId=2&maxPrice=80000'))).toEqual({
      subjectId: 2,
      maxPriceSom: 80_000,
    })
    expect(parseFilters(new URLSearchParams('subjectId=abc&maxPrice=-5'))).toEqual({
      subjectId: undefined,
      maxPriceSom: undefined,
    })
  })

  it('reads the page, falling back to 1', () => {
    expect(parsePage(new URLSearchParams('page=3'))).toBe(3)
    expect(parsePage(new URLSearchParams('page=0'))).toBe(1)
    expect(parsePage(new URLSearchParams('page=x'))).toBe(1)
    expect(parsePage(new URLSearchParams(''))).toBe(1)
  })

  it('writes filters and drops the page', () => {
    const next = applyFilters(new URLSearchParams('page=4&other=1'), { subjectId: 3, maxPriceSom: 100_000 })
    expect(next.toString()).toBe('other=1&subjectId=3&maxPrice=100000')
  })

  it('converts soʻm to tiyin only in the API query', () => {
    expect(toTutorsQuery({ subjectId: 1, maxPriceSom: 80_000 }, 2, 12)).toEqual({
      page: 2,
      limit: 12,
      subjectId: 1,
      maxPrice: 8_000_000,
    })
    expect(toTutorsQuery({}, 1, 12)).toEqual({ page: 1, limit: 12, subjectId: undefined, maxPrice: undefined })
  })
})
