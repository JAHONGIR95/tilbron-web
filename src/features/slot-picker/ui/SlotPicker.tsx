import { useId, useMemo } from 'react'

import type { TutorSlot } from '@/entities/tutor'
import { cn, formatDateTime, formatTime } from '@/shared/lib'
import { buttonVariants } from '@/shared/ui/button'

import { groupSlotsByDay } from '../model/group-slots'

type SlotPickerProps = {
  slots: readonly TutorSlot[]
  /** Selected slot's startsAt, or null. */
  value: string | null
  onChange: (startsAt: string | null) => void
  className?: string
}

/** Free slots grouped by Tashkent day; one can be selected (click again to unselect). */
export function SlotPicker({ slots, value, onChange, className }: SlotPickerProps) {
  const baseId = useId()
  const days = useMemo(() => groupSlotsByDay(slots), [slots])

  return (
    <div className={cn('flex flex-col gap-5', className)}>
      {days.map((day) => {
        const headingId = `${baseId}-${day.dateKey}`
        return (
          <div key={day.dateKey} role="group" aria-labelledby={headingId} className="flex flex-col gap-2">
            <h3 id={headingId} className="text-base font-semibold">
              {day.label}
            </h3>
            <div className="flex flex-wrap gap-2">
              {day.slots.map((slot) => {
                const selected = slot.startsAt === value
                return (
                  <button
                    key={slot.startsAt}
                    type="button"
                    aria-pressed={selected}
                    aria-label={formatDateTime(slot.startsAt)}
                    onClick={() => onChange(selected ? null : slot.startsAt)}
                    className={cn(
                      buttonVariants({ variant: selected ? 'default' : 'outline' }),
                      'min-w-[76px] px-3 tabular-nums',
                      selected && 'border border-primary',
                    )}
                  >
                    {formatTime(slot.startsAt)}
                  </button>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}
