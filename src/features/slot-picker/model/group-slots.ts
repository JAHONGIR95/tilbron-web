import type { TutorSlot } from '@/entities/tutor'
import { formatDate, getTashkentDateKey } from '@/shared/lib'

export type SlotDay = {
  /** Tashkent calendar date, "YYYY-MM-DD". */
  dateKey: string
  /** "Dushanba, 18-yanvar" */
  label: string
  /** Sorted by time. */
  slots: TutorSlot[]
}

/** Groups slots by their Tashkent calendar day, days and times in order. */
export function groupSlotsByDay(slots: readonly TutorSlot[]): SlotDay[] {
  const sorted = [...slots].sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt))
  const days = new Map<string, SlotDay>()

  for (const slot of sorted) {
    const dateKey = getTashkentDateKey(slot.startsAt)
    let day = days.get(dateKey)
    if (!day) {
      day = { dateKey, label: formatDate(slot.startsAt), slots: [] }
      days.set(dateKey, day)
    }
    day.slots.push(slot)
  }

  return [...days.values()]
}
