import { describe, expect, it } from 'vitest'

import { formatMoney } from './money'

describe('formatMoney', () => {
  it('formats 0', () => {
    expect(formatMoney(0)).toBe('0 soʻm')
  })

  it('formats 15 000 000 tiyin as 150 000 soʻm', () => {
    expect(formatMoney(15_000_000)).toBe('150 000 soʻm')
  })

  it('groups large amounts with spaces', () => {
    expect(formatMoney(100_000_000_000)).toBe('1 000 000 000 soʻm')
  })

  it('does not group amounts under 1 000', () => {
    expect(formatMoney(99_900)).toBe('999 soʻm')
  })

  it('shows a tiyin remainder', () => {
    expect(formatMoney(15_000_050)).toBe('150 000,50 soʻm')
    expect(formatMoney(15_000_005)).toBe('150 000,05 soʻm')
  })

  it('formats negative amounts', () => {
    expect(formatMoney(-15_000_000)).toBe('-150 000 soʻm')
  })

  it('uses ʻ (U+02BB) in soʻm, never an ASCII apostrophe', () => {
    const result = formatMoney(15_000_000)
    expect(result).toContain('\u02BB')
    expect(result).not.toMatch(/['\u2018\u2019]/)
  })

  it.each([1.5, Number.NaN, Number.POSITIVE_INFINITY])('throws on non-integer %s', (value) => {
    expect(() => formatMoney(value)).toThrow(TypeError)
  })
})
