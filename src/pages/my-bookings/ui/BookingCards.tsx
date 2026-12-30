import { useTranslation } from 'react-i18next'
import { Calendar } from 'lucide-react'

import { StatusBadge } from '@/entities/booking'
import { CancelBooking } from '@/features/cancel-booking'
import { formatDateTime, formatMoney } from '@/shared/lib'
import { Badge } from '@/shared/ui/badge'
import { Card } from '@/shared/ui/card'
import { UserAvatar } from '@/shared/ui/user-avatar'

import type { BookingsViewProps } from './types'

/** View below the desktop width: one card per booking. */
export function BookingCards({ items, titleId, subjectName, onCancelled }: BookingsViewProps) {
  const { t } = useTranslation()

  return (
    <ul aria-labelledby={titleId} className="grid gap-3 md:grid-cols-2 md:gap-4 lg:grid-cols-3">
      {items.map((booking) => {
        const subject = subjectName(booking.tutor.subjectId)
        return (
          <li key={booking.id}>
            <Card className="h-full gap-4 p-5 sm:gap-4 sm:p-5">
              <div className="flex items-start gap-3">
                <UserAvatar fullName={booking.tutor.fullName} className="size-11" fallbackClassName="text-sm" />
                <div className="flex min-w-0 flex-col gap-1.5">
                  <h3 className="text-lg font-semibold wrap-anywhere">{booking.tutor.fullName}</h3>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="secondary">{subject}</Badge>
                    <StatusBadge status={booking.status} />
                  </div>
                </div>
              </div>
              <div className="flex flex-col gap-1.5 text-sm tabular-nums">
                <p className="flex items-center gap-2">
                  <Calendar aria-hidden className="size-4 shrink-0" />
                  {formatDateTime(booking.startsAt)}
                </p>
                <p className="pl-6 text-muted-foreground">
                  {formatMoney(booking.tutor.pricePerHourTiyin)} {t('common.perHour')}
                </p>
              </div>
              <CancelBooking
                booking={booking}
                subjectName={subject}
                onCancelled={onCancelled}
                size="lg"
                className="mt-auto w-full"
              />
            </Card>
          </li>
        )
      })}
    </ul>
  )
}
