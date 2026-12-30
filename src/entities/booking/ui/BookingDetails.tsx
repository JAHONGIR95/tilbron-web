import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import { cn, formatDateTime, formatMoney } from '@/shared/lib'

type BookingDetailsProps = {
  tutorName: string
  subjectName: string
  /** ISO string, UTC. */
  startsAt: string
  /** Left out where the price does not matter (cancel dialog). */
  pricePerHourTiyin?: number
  className?: string
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right font-medium tabular-nums">{children}</dd>
    </div>
  )
}

/** Muted summary of one lesson: tutor, subject, time and price. */
export function BookingDetails({
  tutorName,
  subjectName,
  startsAt,
  pricePerHourTiyin,
  className,
}: BookingDetailsProps) {
  const { t } = useTranslation()

  return (
    <dl className={cn('flex flex-col gap-2 rounded-md bg-muted px-4 py-3 text-sm', className)}>
      <Row label={t('booking.fields.tutor')}>{tutorName}</Row>
      <Row label={t('booking.fields.subject')}>{subjectName}</Row>
      <Row label={t('booking.fields.time')}>{formatDateTime(startsAt)}</Row>
      {pricePerHourTiyin !== undefined && (
        <Row label={t('booking.fields.price')}>
          {formatMoney(pricePerHourTiyin)} {t('common.perHour')}
        </Row>
      )}
    </dl>
  )
}
