import { describe, expect, it } from 'vitest'

import type { BookingListItem, BookingStatus } from '@/entities/booking'

import { groupBookings } from './group-bookings'

const item = (id: number, status: BookingStatus, day: number): BookingListItem => ({
  id,
  studentId: 3,
  tutorId: 1,
  startsAt: `2030-01-${day}T05:00:00.000Z`,
  status,
  createdAt: '2026-12-23T07:17:52.379Z',
  tutor: { id: 1, fullName: 'Aziz Karimov', subjectId: 1, pricePerHourTiyin: 15_000_000 },
  student: { id: 3, fullName: 'Dilnoza Rahimova' },
})

describe('groupBookings', () => {
  it('upcoming: active and in the future, soonest first; the rest: newest first', () => {
    const now = Date.parse('2030-01-20T12:00:00.000Z')
    const { upcoming, past } = groupBookings(
      [
        item(1, 'pending', 25),
        item(2, 'cancelled', 24),
        item(3, 'confirmed', 22),
        item(4, 'confirmed', 19),
        item(5, 'completed', 18),
      ],
      now,
    )

    expect(upcoming.map((b) => b.id)).toEqual([3, 1])
    expect(past.map((b) => b.id)).toEqual([2, 4, 5])
  })
})
