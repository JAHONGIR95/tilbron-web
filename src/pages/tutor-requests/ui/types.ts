import type { BookingListItem } from '@/entities/booking'

import type { RequestTab } from '../model/tabs'

/** Props shared by the card and the table view of one tab. */
export type RequestsViewProps = {
  tab: RequestTab
  items: BookingListItem[]
  /** Undefined while subjects load or when they failed: the name is only a detail here. */
  subjectName: (subjectId: number) => string | undefined
  /** The row with the focus is about to leave the list. */
  onFocusLost: () => void
}
