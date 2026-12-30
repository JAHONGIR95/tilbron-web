import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import { cn, formatDateTime, formatMoney } from '@/shared/lib'

type StudentViewProps = {
  tutorName: string
  subjectName: string
  /** Left out where the price does not matter (cancel dialog). */
  pricePerHourTiyin?: number
}

/** The tutor knows the subject and the price; what matters is who comes. */
type TutorViewProps = { studentName: string }

/** The admin belongs to neither side, so both are named. */
type AdminViewProps = { studentName: string; tutorName: string; subjectName: string }

type BookingDetailsProps = (StudentViewProps | TutorViewProps | AdminViewProps) & {
  /** ISO string, UTC. */
  startsAt: string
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

/**
 * Muted summary of one lesson. For a student: tutor, subject, time and price; for a
 * tutor: student and time; for the admin: student, tutor, subject and time.
 */
export function BookingDetails({ startsAt, className, ...details }: BookingDetailsProps) {
  const { t } = useTranslation()
  const time = formatDateTime(startsAt)

  return (
    <dl className={cn('flex flex-col gap-2 rounded-md bg-muted px-4 py-3 text-sm', className)}>
      {'studentName' in details ? (
        <>
          <Row label={t('booking.fields.student')}>{details.studentName}</Row>
          {'tutorName' in details && (
            <>
              <Row label={t('booking.fields.tutor')}>{details.tutorName}</Row>
              <Row label={t('booking.fields.subject')}>{details.subjectName}</Row>
            </>
          )}
          <Row label={t('booking.fields.lessonTime')}>{time}</Row>
        </>
      ) : (
        <>
          <Row label={t('booking.fields.tutor')}>{details.tutorName}</Row>
          <Row label={t('booking.fields.subject')}>{details.subjectName}</Row>
          <Row label={t('booking.fields.time')}>{time}</Row>
          {details.pricePerHourTiyin !== undefined && (
            <Row label={t('booking.fields.price')}>
              {formatMoney(details.pricePerHourTiyin)} {t('common.perHour')}
            </Row>
          )}
        </>
      )}
    </dl>
  )
}
