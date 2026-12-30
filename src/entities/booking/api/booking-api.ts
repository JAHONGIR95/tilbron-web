import { baseApi } from '@/shared/api'
import type { Paginated } from '@/shared/lib'

import type {
  Booking,
  BookingListItem,
  CancelBookingArgs,
  CreateBookingRequest,
  GetBookingsParams,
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

const listAndItems = (result: Paginated<BookingListItem> | undefined) => [
  { type: 'Booking' as const, id: 'LIST' },
  ...(result?.items ?? []).map(({ id }) => ({ type: 'Booking' as const, id })),
]

export const bookingApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getMyBookings: build.query<Paginated<BookingListItem>, GetMyBookingsParams>({
      query: (params) => ({ url: '/bookings/me', params }),
      providesTags: listAndItems,
    }),
    /** Admin only: everybody's bookings, oldest startsAt first. */
    getBookings: build.query<Paginated<BookingListItem>, GetBookingsParams>({
      query: (params) => ({ url: '/bookings', params }),
      providesTags: listAndItems,
    }),
    createBooking: build.mutation<Booking, CreateBookingRequest>({
      query: (body) => ({ url: '/bookings', method: 'POST', body }),
      invalidatesTags: (_result, _error, { tutorId }) => listAndSlots(tutorId),
    }),
    /** The slot stays taken, so only the bookings are read again (every tab: they all provide LIST). */
    confirmBooking: build.mutation<Booking, number>({
      query: (id) => ({ url: `/bookings/${id}/confirm`, method: 'POST' }),
      invalidatesTags: (_result, _error, id) => [
        { type: 'Booking', id: 'LIST' },
        { type: 'Booking', id },
      ],
    }),
    cancelBooking: build.mutation<Booking, CancelBookingArgs>({
      query: ({ id }) => ({ url: `/bookings/${id}/cancel`, method: 'POST' }),
      invalidatesTags: (_result, _error, { tutorId }) => listAndSlots(tutorId),
    }),
    /** Admin only. The lesson is over, so no slot changes. */
    completeBooking: build.mutation<Booking, number>({
      query: (id) => ({ url: `/bookings/${id}/complete`, method: 'POST' }),
      invalidatesTags: (_result, _error, id) => [
        { type: 'Booking', id: 'LIST' },
        { type: 'Booking', id },
      ],
    }),
  }),
})

export const {
  useGetMyBookingsQuery,
  useGetBookingsQuery,
  useCreateBookingMutation,
  useConfirmBookingMutation,
  useCancelBookingMutation,
  useCompleteBookingMutation,
} = bookingApi
