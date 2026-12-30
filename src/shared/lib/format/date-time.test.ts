import { describe, expect, it } from 'vitest'

import { formatDate, formatDateTime, formatShortDateTime, formatTime, getTashkentDateKey } from './date-time'

describe('formatDateTime', () => {
  it('converts UTC to Tashkent time (UTC+5)', () => {
    expect(formatDateTime('2030-01-20T05:00:00.000Z')).toBe('Yakshanba, 20-yanvar, 10:00')
  })

  it('moves to the next day when Tashkent has already passed midnight', () => {
    // 19 January 20:30 UTC is 20 January 01:30 in Tashkent.
    expect(formatDateTime('2030-01-19T20:30:00.000Z')).toBe('Yakshanba, 20-yanvar, 01:30')
  })

  it('handles the year rollover', () => {
    expect(formatDateTime('2029-12-31T19:00:00.000Z')).toBe('Seshanba, 1-yanvar, 00:00')
  })

  it('formats a Monday', () => {
    expect(formatDateTime('2029-01-15T05:00:00.000Z')).toBe('Dushanba, 15-yanvar, 10:00')
  })

  it('pads hours and minutes', () => {
    expect(formatDateTime('2026-12-10T04:05:00.000Z')).toBe('Payshanba, 10-dekabr, 09:05')
  })

  it('throws on an invalid date', () => {
    expect(() => formatDateTime('not a date')).toThrow(RangeError)
  })
})

describe('formatDate / formatTime / getTashkentDateKey', () => {
  it('formats the Tashkent day without time', () => {
    expect(formatDate('2030-01-20T05:00:00.000Z')).toBe('Yakshanba, 20-yanvar')
  })

  it('formats the Tashkent time', () => {
    expect(formatTime('2030-01-20T05:00:00.000Z')).toBe('10:00')
  })

  it('keys a late UTC evening to the next Tashkent day', () => {
    expect(getTashkentDateKey('2030-01-19T19:30:00.000Z')).toBe('2030-01-20')
    expect(getTashkentDateKey('2030-01-19T18:59:00.000Z')).toBe('2030-01-19')
  })

  it('throws on an invalid date', () => {
    expect(() => formatDate('nope')).toThrow(RangeError)
    expect(() => formatTime('nope')).toThrow(RangeError)
    expect(() => getTashkentDateKey('nope')).toThrow(RangeError)
  })
})

describe('formatShortDateTime', () => {
  it('leaves the weekday out, in Tashkent time', () => {
    expect(formatShortDateTime('2026-12-25T09:20:00.000Z')).toBe('25-dekabr, 14:20')
    expect(formatShortDateTime('2026-12-31T19:30:00.000Z')).toBe('1-yanvar, 00:30')
  })

  it('throws on an invalid date', () => {
    expect(() => formatShortDateTime('nope')).toThrow(RangeError)
  })
})
