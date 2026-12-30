import type { Booking } from './types'

/** Every lesson takes one hour (docs/TILBRON_BRIEF.md §5). */
const LESSON_DURATION_MS = 3_600_000

export function hasLessonEnded(startsAt: string, now: number): boolean {
  return Date.parse(startsAt) + LESSON_DURATION_MS <= now
}

/** Same rule as the backend: only a confirmed lesson that has ended can become completed. */
export function canCompleteBooking({ status, startsAt }: Pick<Booking, 'status' | 'startsAt'>, now: number): boolean {
  return status === 'confirmed' && hasLessonEnded(startsAt, now)
}
