import { describe, expect, it } from 'vitest'

import { canCompleteBooking } from './can-complete'

const startsAt = '2026-12-22T05:00:00.000Z'
const at = (iso: string) => Date.parse(iso)

describe('canCompleteBooking', () => {
  it.each([
    ['exactly at the end of the hour', '2026-12-22T06:00:00.000Z', true],
    ['one minute before the end', '2026-12-22T05:59:00.000Z', false],
    ['a day later', '2026-12-23T05:00:00.000Z', true],
    ['before the start', '2026-12-22T04:00:00.000Z', false],
  ])('confirmed, %s', (_name, now, expected) => {
    expect(canCompleteBooking({ status: 'confirmed', startsAt }, at(now))).toBe(expected)
  })

  it.each(['pending', 'completed', 'cancelled'] as const)('%s: never, even after the lesson', (status) => {
    expect(canCompleteBooking({ status, startsAt }, at('2026-12-23T05:00:00.000Z'))).toBe(false)
  })
})
