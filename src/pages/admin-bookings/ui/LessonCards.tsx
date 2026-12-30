import { useTranslation } from 'react-i18next'

import { StatusBadge } from '@/entities/booking'
import { CompleteBooking } from '@/features/complete-booking'
import { formatDateTime, formatMoney } from '@/shared/lib'
import { Card } from '@/shared/ui/card'

import type { LessonsViewProps } from './types'

/** View below the desktop width: one card per lesson. */
export function LessonCards({ items, total, now, subjectName, onCompleted }: LessonsViewProps) {
  const { t } = useTranslation()

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-muted-foreground">{t('pages.adminBookings.total', { total })}</p>
      <ul aria-label={t('pages.adminBookings.listLabel')} className="grid gap-3 md:grid-cols-2 md:gap-4">
        {items.map((booking) => {
          const subject = subjectName(booking.tutor.subjectId)
          return (
            <li key={booking.id}>
              <Card className="h-full gap-4 p-5 sm:gap-4 sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <h2 className="text-lg font-semibold wrap-anywhere">{booking.student.fullName}</h2>
                    <p className="text-sm text-muted-foreground tabular-nums">{formatDateTime(booking.startsAt)}</p>
                  </div>
                  <StatusBadge status={booking.status} className="shrink-0" />
                </div>
                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
                  <dt className="text-muted-foreground">{t('booking.fields.tutor')}</dt>
                  <dd className="text-right font-medium wrap-anywhere">{booking.tutor.fullName}</dd>
                  <dt className="text-muted-foreground">{t('booking.fields.subject')}</dt>
                  <dd className="text-right font-medium">{subject}</dd>
                  <dt className="text-muted-foreground">{t('booking.fields.price')}</dt>
                  <dd className="text-right font-medium tabular-nums">
                    {formatMoney(booking.tutor.pricePerHourTiyin)} {t('common.perHour')}
                  </dd>
                </dl>
                <CompleteBooking
                  booking={booking}
                  subjectName={subject}
                  now={now}
                  onCompleted={onCompleted}
                  size="lg"
                  className="mt-auto"
                />
              </Card>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
