import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { generatePath, Link, Navigate, useParams, useSearchParams } from 'react-router'
import { ChevronLeft } from 'lucide-react'

import { BookingDetails, type Booking } from '@/entities/booking'
import { useGetSubjectsQuery } from '@/entities/subject'
import { useGetTutorQuery } from '@/entities/tutor'
import { CreateBooking } from '@/features/create-booking'
import { ROUTES } from '@/shared/config'
import { isNotFoundError, parsePositiveInt } from '@/shared/lib'
import { Button } from '@/shared/ui/button'
import { Card } from '@/shared/ui/card'
import { Skeleton } from '@/shared/ui/skeleton'
import { ErrorState, NotFoundView } from '@/shared/ui/state-views'

import { parseStartsAt } from '../lib/parse-starts-at'
import { BookingSuccess } from './BookingSuccess'

const cardClass = 'max-w-[560px] gap-4 p-5 sm:gap-4 sm:p-6'

function TutorNotFound() {
  const { t } = useTranslation()
  return <NotFoundView title={t('profile.notFoundTitle')} description={t('profile.notFoundDescription')} />
}

function BookingFlow({ tutorId, rawStartsAt }: { tutorId: number; rawStartsAt: string | null }) {
  const { t } = useTranslation()
  // Checked once: a slot that starts while the page is open must not close it.
  const [startsAt] = useState(() => parseStartsAt(rawStartsAt))
  const [booking, setBooking] = useState<Booking | null>(null)
  const tutor = useGetTutorQuery(tutorId)
  const subjects = useGetSubjectsQuery()

  const tutorPath = generatePath(ROUTES.tutorProfile, { tutorId: String(tutorId) })
  if (!startsAt) return <Navigate to={tutorPath} replace />
  if (isNotFoundError(tutor.error)) return <TutorNotFound />

  let content
  if (tutor.data && subjects.data) {
    const { fullName, subjectId, pricePerHourTiyin } = tutor.data
    const details = {
      tutorName: fullName,
      subjectName: subjects.data.find((s) => s.id === subjectId)?.name ?? t('tutor.unknownSubject'),
      startsAt,
      pricePerHourTiyin,
    }
    if (booking) return <BookingSuccess {...details} startsAt={booking.startsAt} />

    content = (
      <Card className={cardClass}>
        <h2 className="text-xl font-semibold">{t('pages.booking.details')}</h2>
        <BookingDetails {...details} />
        <CreateBooking {...details} tutorId={tutorId} onBooked={setBooking} />
        <p className="text-xs text-muted-foreground">{t('pages.booking.noPayment')}</p>
      </Card>
    )
  } else if (tutor.isError || subjects.isError) {
    const retry = () => {
      if (tutor.isError) void tutor.refetch()
      if (subjects.isError) void subjects.refetch()
    }
    content = <ErrorState title={t('profile.error')} onRetry={retry} />
  } else {
    content = (
      <div aria-busy="true" aria-label={t('profile.loading')}>
        <Card aria-hidden className={cardClass}>
          <Skeleton className="h-7 w-44 rounded-sm" />
          <Skeleton className="h-32" />
          <Skeleton className="h-11" />
          <Skeleton className="h-4 w-52 rounded-sm" />
        </Card>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <Button asChild variant="ghost" className="-ml-3 self-start">
        <Link to={tutorPath}>
          <ChevronLeft aria-hidden />
          {t('pages.booking.backToTutor')}
        </Link>
      </Button>
      <h1 className="text-3xl font-bold tracking-tight">{t('pages.booking.title')}</h1>
      {content}
    </div>
  )
}

/** /tutors/:tutorId/book?startsAt=… — summary, confirm dialog, success screen. */
export function BookingPage() {
  const { tutorId } = useParams()
  const [searchParams] = useSearchParams()
  const id = parsePositiveInt(tutorId)
  const rawStartsAt = searchParams.get('startsAt')

  if (id === undefined) return <TutorNotFound />
  // key: another slot starts the flow from the beginning.
  return <BookingFlow key={`${id}-${rawStartsAt}`} tutorId={id} rawStartsAt={rawStartsAt} />
}
