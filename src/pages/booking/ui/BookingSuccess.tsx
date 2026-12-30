import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Check } from 'lucide-react'

import { BookingDetails } from '@/entities/booking'
import { ROUTES } from '@/shared/config'
import { Button } from '@/shared/ui/button'
import { Card } from '@/shared/ui/card'

type BookingSuccessProps = {
  tutorName: string
  subjectName: string
  startsAt: string
  pricePerHourTiyin: number
}

/** "Soʻrov yuborildi" card. Focus moves to its heading. */
export function BookingSuccess(props: BookingSuccessProps) {
  const { t } = useTranslation()
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    headingRef.current?.focus()
  }, [])

  return (
    <Card className="mx-auto mt-4 w-full max-w-[480px] items-center gap-5 p-5 text-center sm:gap-5 sm:p-8">
      <div
        aria-hidden
        className="grid size-14 place-items-center rounded-full bg-status-completed text-status-completed-foreground"
      >
        <Check className="size-7" />
      </div>
      <div className="flex flex-col gap-2">
        <h1 ref={headingRef} tabIndex={-1} className="text-2xl font-bold tracking-tight outline-none">
          {t('pages.booking.successTitle')}
        </h1>
        <p className="text-muted-foreground">{t('pages.booking.successDescription')}</p>
      </div>
      <BookingDetails {...props} className="w-full" />
      <Button asChild size="lg" className="w-full">
        <Link to={ROUTES.myBookings}>{t('pages.booking.myBookings')}</Link>
      </Button>
    </Card>
  )
}
