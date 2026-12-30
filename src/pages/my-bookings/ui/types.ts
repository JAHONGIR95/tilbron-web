import type { BookingListItem } from '@/entities/booking'

/** Props shared by the card and the table view of one section. */
export type BookingsViewProps = {
  items: BookingListItem[]
  /** id of the section heading that names the list. */
  titleId: string
  subjectName: (subjectId: number) => string
  onCancelled: () => void
}
