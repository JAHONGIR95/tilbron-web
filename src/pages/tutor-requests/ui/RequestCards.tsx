import { useTranslation } from 'react-i18next'
import { Calendar } from 'lucide-react'

import { StatusBadge } from '@/entities/booking'
import { CancelBooking } from '@/features/cancel-booking'
import { ConfirmBooking } from '@/features/confirm-booking'
import { formatDateTime, formatShortDateTime } from '@/shared/lib'
import { Card } from '@/shared/ui/card'
import { UserAvatar } from '@/shared/ui/user-avatar'

import type { RequestsViewProps } from './types'

/** View below the desktop width: one card per request. */
export function RequestCards({ tab, items, subjectName, onFocusLost }: RequestsViewProps) {
  const { t } = useTranslation()

  return (
    <ul
      aria-label={t(`pages.tutorRequests.${tab}.listLabel`)}
      className="grid gap-3 md:grid-cols-2 md:gap-4"
    >
      {items.map((booking) => {
        const detail =
          tab === 'pending'
            ? t('pages.tutorRequests.sentAt', { time: formatShortDateTime(booking.createdAt) })
            : subjectName(booking.tutor.subjectId)
        return (
          <li key={booking.id}>
            <Card className="h-full gap-4 p-5 sm:gap-4 sm:p-5">
              <div className="flex items-start gap-3">
                <UserAvatar fullName={booking.student.fullName} className="size-11" fallbackClassName="text-sm" />
                <div className="flex min-w-0 flex-col gap-0.5">
                  <h2 className="text-lg font-semibold wrap-anywhere">{booking.student.fullName}</h2>
                  {detail && <p className="text-xs text-muted-foreground tabular-nums">{detail}</p>}
                  <StatusBadge status={booking.status} className="mt-1" />
                </div>
              </div>
              <p className="flex items-center gap-2 text-sm tabular-nums">
                <Calendar aria-hidden className="size-4 shrink-0" />
                {formatDateTime(booking.startsAt)}
              </p>
              <div className="mt-auto flex flex-wrap gap-2">
                <CancelBooking
                  viewer="tutor"
                  booking={booking}
                  onCancelled={onFocusLost}
                  size="lg"
                  className="flex-1 px-3"
                />
                <ConfirmBooking booking={booking} onFocusLost={onFocusLost} size="lg" className="flex-1 has-[>svg]:px-3" />
              </div>
            </Card>
          </li>
        )
      })}
    </ul>
  )
}
