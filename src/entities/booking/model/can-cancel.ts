import type { BookingStatus } from './types'

/** Same rule as the backend: only pending and confirmed can become cancelled. */
export function canCancelBooking(status: BookingStatus): boolean {
  return status === 'pending' || status === 'confirmed'
}
