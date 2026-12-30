import { type BookingListItem, canCancelBooking } from '@/entities/booking'

/**
 * Splits one page of bookings into the two sections of the design:
 * upcoming active lessons, soonest first, and everything else, newest first.
 */
export function groupBookings(items: readonly BookingListItem[], now: number) {
  const byTime = (a: BookingListItem, b: BookingListItem) => Date.parse(a.startsAt) - Date.parse(b.startsAt)
  const isUpcoming = (item: BookingListItem) => canCancelBooking(item.status) && Date.parse(item.startsAt) > now

  return {
    upcoming: items.filter(isUpcoming).sort(byTime),
    past: items.filter((item) => !isUpcoming(item)).sort((a, b) => byTime(b, a)),
  }
}
