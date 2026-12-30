import { describe, expect, it } from 'vitest'

import { formatMoney, somToTiyin, tiyinToSom } from './money'

describe('somToTiyin', () => {
  it('converts 150 000 soʻm to 15 000 000 tiyin', () => {
    expect(somToTiyin(150_000)).toBe(15_000_000)
  })

  it('converts 0', () => {
    expect(somToTiyin(0)).toBe(0)
  })

  it('round-trips with formatMoney', () => {
    expect(formatMoney(somToTiyin(10_000))).toBe('10\u00A0000\u00A0soʻm')
  })

  it.each([1.5, Number.NaN, Number.POSITIVE_INFINITY])('throws on non-integer %s', (value) => {
    expect(() => somToTiyin(value)).toThrow(TypeError)
  })
})

// Expected strings are written with ordinary spaces for readability;
// formatMoney must output U+00A0 (non-breaking space) in their place.
const nbsp = (text: string) => text.replaceAll(' ', '\u00A0')

describe('formatMoney', () => {
  it('formats 0', () => {
    expect(formatMoney(0)).toBe(nbsp('0 soʻm'))
  })

  it('formats 15 000 000 tiyin as 150 000 soʻm', () => {
    expect(formatMoney(15_000_000)).toBe(nbsp('150 000 soʻm'))
  })

  it('groups large amounts', () => {
    expect(formatMoney(100_000_000_000)).toBe(nbsp('1 000 000 000 soʻm'))
  })

  it('does not group amounts under 1 000', () => {
    expect(formatMoney(99_900)).toBe(nbsp('999 soʻm'))
  })

  it('shows a tiyin remainder', () => {
    expect(formatMoney(15_000_050)).toBe(nbsp('150 000,50 soʻm'))
    expect(formatMoney(15_000_005)).toBe(nbsp('150 000,05 soʻm'))
  })

  it('formats negative amounts', () => {
    expect(formatMoney(-15_000_000)).toBe(nbsp('-150 000 soʻm'))
  })

  it('uses only non-breaking spaces (U+00A0), so the amount never wraps', () => {
    const result = formatMoney(100_000_000_000)
    expect(result).not.toContain(' ')
    expect(result.match(/\u00A0/g)).toHaveLength(4)
    expect(result.endsWith('\u00A0soʻm')).toBe(true)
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

describe('tiyinToSom', () => {
  it('is the reverse of somToTiyin and drops a rest below 1 soʻm', () => {
    expect(tiyinToSom(15_000_000)).toBe(150_000)
    expect(tiyinToSom(15_000_050)).toBe(150_000)
  })

  it('throws on a non-integer', () => {
    expect(() => tiyinToSom(1.5)).toThrow(TypeError)
  })
})
