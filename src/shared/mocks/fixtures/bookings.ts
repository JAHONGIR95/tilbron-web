import { generateSlots } from './slots'
import { DEMO_TUTOR_ID } from './tutors'

// Shape: docs/TILBRON_BRIEF.md §5. GET /bookings/me joins tutor and student (see db.ts).
export type BookingFixture = {
  id: number
  studentId: number
  tutorId: number
  startsAt: string
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
  createdAt: string
}

const DAY_MS = 86_400_000

/** Whole hour in Tashkent, `days` ago. 10:00 Tashkent = 05:00 UTC. */
function pastLesson(now: Date, days: number, tashkentHour: number): string {
  const date = new Date(now.getTime() - days * DAY_MS)
  date.setUTCHours(tashkentHour - 5, 0, 0, 0)
  return date.toISOString()
}

/** The n-th generated slot of a tutor, so an upcoming booking really takes a slot. */
function slotOf(tutorId: number, index: number, now: Date): string {
  const slots = generateSlots(tutorId, now)
  return slots[Math.min(index, slots.length - 1)].startsAt
}

/**
 * Always relative to today: bookings of the demo student in all 4 statuses, and
 * the demo tutor's requests from other students. The demo student's pending
 * booking at tutor 1 is one of those requests too.
 */
export function createBookings(studentId: number, now: Date = new Date()): BookingFixture[] {
  const rows: Array<Pick<BookingFixture, 'tutorId' | 'startsAt' | 'status'> & { studentId?: number }> = [
    { tutorId: 1, startsAt: slotOf(1, 3, now), status: 'pending' },
    { tutorId: 7, startsAt: slotOf(7, 6, now), status: 'confirmed' },
    { tutorId: 10, startsAt: slotOf(10, 9, now), status: 'pending' },
    { tutorId: 6, startsAt: slotOf(6, 5, now), status: 'cancelled' },
    { tutorId: 3, startsAt: pastLesson(now, 5, 15), status: 'completed' },
    { tutorId: 1, startsAt: pastLesson(now, 7, 10), status: 'completed' },
    { tutorId: 8, startsAt: pastLesson(now, 9, 17), status: 'cancelled' },
    { tutorId: 7, startsAt: pastLesson(now, 14, 11), status: 'completed' },
    { tutorId: 11, startsAt: pastLesson(now, 20, 9), status: 'completed' },
    // Slot indexes differ from the demo student's (3), so no slot is booked twice.
    { studentId: 4, tutorId: DEMO_TUTOR_ID, startsAt: slotOf(DEMO_TUTOR_ID, 5, now), status: 'pending' },
    { studentId: 5, tutorId: DEMO_TUTOR_ID, startsAt: slotOf(DEMO_TUTOR_ID, 8, now), status: 'pending' },
    { studentId: 6, tutorId: DEMO_TUTOR_ID, startsAt: slotOf(DEMO_TUTOR_ID, 1, now), status: 'confirmed' },
    { studentId: 7, tutorId: DEMO_TUTOR_ID, startsAt: slotOf(DEMO_TUTOR_ID, 6, now), status: 'confirmed' },
  ]

  return rows.map((row, index) => ({
    id: 20 + index,
    studentId,
    ...row,
    // Created two days before the lesson, but never in the future: recent ones are some hours apart.
    createdAt: new Date(
      Math.min(Date.parse(row.startsAt) - 2 * DAY_MS, now.getTime() - (index + 1) * 95 * 60_000),
    ).toISOString(),
  }))
}
