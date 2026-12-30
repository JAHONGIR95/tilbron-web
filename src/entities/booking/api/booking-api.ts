import { baseApi } from '@/shared/api'
import type { Paginated } from '@/shared/lib'

import type {
  Booking,
  BookingListItem,
  CancelBookingArgs,
  CreateBookingRequest,
  GetMyBookingsParams,
} from '../model/types'

/**
 * Tags are invalidated on errors too: after a 409 the slot or the status we
 * showed was stale, so both the list and the tutor's slots must be read again.
 */
const listAndSlots = (tutorId: number) => [
  { type: 'Booking' as const, id: 'LIST' },
  { type: 'Slot' as const, id: tutorId },
]

export const bookingApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getMyBookings: build.query<Paginated<BookingListItem>, GetMyBookingsParams>({
      query: (params) => ({ url: '/bookings/me', params }),
      providesTags: (result) => [
        { type: 'Booking', id: 'LIST' },
        ...(result?.items ?? []).map(({ id }) => ({ type: 'Booking' as const, id })),
      ],
    }),
    createBooking: build.mutation<Booking, CreateBookingRequest>({
      query: (body) => ({ url: '/bookings', method: 'POST', body }),
      invalidatesTags: (_result, _error, { tutorId }) => listAndSlots(tutorId),
    }),
    cancelBooking: build.mutation<Booking, CancelBookingArgs>({
      query: ({ id }) => ({ url: `/bookings/${id}/cancel`, method: 'POST' }),
      invalidatesTags: (_result, _error, { tutorId }) => listAndSlots(tutorId),
    }),
  }),
})

export const { useGetMyBookingsQuery, useCreateBookingMutation, useCancelBookingMutation } = bookingApi
