import type { BookingListItem } from '@/entities/booking'

/** Props shared by the card and the table view of the lessons. */
export type LessonsViewProps = {
  items: BookingListItem[]
  /** On all pages, not only this one. */
  total: number
  /** Current time in ms: a lesson can be completed only after it has ended. */
  now: number
  subjectName: (subjectId: number) => string
  onCompleted: () => void
}
