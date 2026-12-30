export const BOOKING_STATUSES = ['pending', 'confirmed', 'completed', 'cancelled'] as const

export type BookingStatus = (typeof BOOKING_STATUSES)[number]

/** A booking, exactly as the API returns it (docs/TILBRON_BRIEF.md §5). */
export type Booking = {
  id: number
  studentId: number
  tutorId: number
  /** ISO string, UTC. */
  startsAt: string
  status: BookingStatus
  /** ISO string, UTC. */
  createdAt: string
}

/** An item of GET /bookings/me and GET /bookings: the booking with both sides joined. */
export type BookingListItem = Booking & {
  tutor: {
    id: number
    fullName: string
    subjectId: number
    /** Integer, in tiyin. Display only through formatMoney. */
    pricePerHourTiyin: number
  }
  student: { id: number; fullName: string }
}

/** Page size of the tutor's requests. The header count uses it too, so both share one cached request. */
export const REQUESTS_PAGE_SIZE = 20

export type GetMyBookingsParams = {
  page: number
  limit: number
  /** Only bookings in this status; all of them when left out. */
  status?: BookingStatus
}

/** Page size of the admin's lessons. The header count uses it too, so both share one cached request. */
export const ADMIN_BOOKINGS_PAGE_SIZE = 20

/** GET /bookings (admin) takes the same params as GET /bookings/me. */
export type GetBookingsParams = GetMyBookingsParams

/** No studentId: the backend takes it from the token. */
export type CreateBookingRequest = { tutorId: number; startsAt: string }

/** tutorId is not sent; it says whose slots to refresh, also when the request fails with 409. */
export type CancelBookingArgs = { id: number; tutorId: number }
