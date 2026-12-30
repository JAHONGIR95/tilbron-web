import type { Tutor } from '@/entities/tutor'

/** Props shared by the card and the table view of the applications. */
export type TutorsViewProps = {
  items: Tutor[]
  /** On all pages, not only this one. */
  total: number
  subjectName: (subjectId: number) => string
  onApproved: () => void
}
