import { useId, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, Navigate, useSearchParams } from 'react-router'
import { Calendar, Search } from 'lucide-react'

import { useGetMyBookingsQuery } from '@/entities/booking'
import { useGetSubjectsQuery } from '@/entities/subject'
import { ROUTES } from '@/shared/config'
import { parsePositiveInt, useMediaQuery } from '@/shared/lib'
import { Button } from '@/shared/ui/button'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/shared/ui/empty'
import { PagePagination } from '@/shared/ui/page-pagination'
import { ErrorState } from '@/shared/ui/state-views'

import { groupBookings } from '../lib/group-bookings'
import { BookingCards } from './BookingCards'
import { BookingsSkeleton } from './BookingsSkeleton'
import { BookingsTable } from './BookingsTable'
import type { BookingsViewProps } from './types'

const PAGE_SIZE = 20

type SectionProps = Omit<BookingsViewProps, 'titleId'> & { title: string; asTable: boolean }

function BookingsSection({ title, asTable, ...view }: SectionProps) {
  const titleId = useId()
  if (view.items.length === 0) return null
  const View = asTable ? BookingsTable : BookingCards

  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-3">
      <h2 id={titleId} className="text-lg font-semibold">
        {title}
      </h2>
      <View {...view} titleId={titleId} />
    </section>
  )
}

function FindTutorButton({ size, className }: { size?: 'lg'; className?: string }) {
  const { t } = useTranslation()
  return (
    <Button asChild size={size} className={className}>
      <Link to={ROUTES.tutorsCatalog}>
        <Search aria-hidden />
        {t('pages.myBookings.findTutor')}
      </Link>
    </Button>
  )
}

export function MyBookingsPage() {
  const { t } = useTranslation()
  const [searchParams] = useSearchParams()
  const page = parsePositiveInt(searchParams.get('page')) ?? 1
  const headingRef = useRef<HTMLHeadingElement>(null)
  const [now] = useState(() => Date.now())
  // Only one of the two views is in the DOM: the table needs the full 1280 px layout.
  const asTable = useMediaQuery('(min-width: 80rem)')

  const bookings = useGetMyBookingsQuery({ page, limit: PAGE_SIZE })
  const subjects = useGetSubjectsQuery()
  const { currentData } = bookings

  let content
  // Data first: a failed background refetch keeps the list on screen.
  if (currentData && subjects.data) {
    // ?page= past the end
    if (currentData.items.length === 0 && currentData.total > 0) return <Navigate to={ROUTES.myBookings} replace />

    if (currentData.total === 0) {
      content = (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Calendar />
            </EmptyMedia>
            <EmptyTitle asChild>
              <h2>{t('pages.myBookings.emptyTitle')}</h2>
            </EmptyTitle>
            <EmptyDescription>{t('pages.myBookings.emptyDescription')}</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <FindTutorButton size="lg" className="md:h-10 md:text-sm" />
          </EmptyContent>
        </Empty>
      )
    } else {
      const { upcoming, past } = groupBookings(currentData.items, now)
      const totalPages = Math.ceil(currentData.total / PAGE_SIZE)
      const view = {
        asTable,
        subjectName: (id: number) => subjects.data?.find((s) => s.id === id)?.name ?? t('tutor.unknownSubject'),
        onCancelled: () => headingRef.current?.focus(),
      }
      content = (
        <>
          <BookingsSection {...view} title={t('pages.myBookings.upcoming')} items={upcoming} />
          <BookingsSection {...view} title={t('pages.myBookings.past')} items={past} />
          {totalPages > 1 && <PagePagination page={page} totalPages={totalPages} />}
        </>
      )
    }
  } else if ((bookings.isError && !bookings.isFetching) || subjects.isError) {
    const retry = () => {
      if (bookings.isError) void bookings.refetch()
      if (subjects.isError) void subjects.refetch()
    }
    content = <ErrorState title={t('pages.myBookings.error')} onRetry={retry} />
  } else {
    content = (
      <div aria-busy="true" aria-label={t('pages.myBookings.loading')}>
        <BookingsSkeleton asTable={asTable} />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-8 pt-2 md:pt-4">
      <div className="flex items-end justify-between gap-6">
        <div className="flex min-w-0 flex-col gap-2">
          <h1 ref={headingRef} tabIndex={-1} className="text-3xl font-bold tracking-tight outline-none">
            {t('pages.myBookings.title')}
          </h1>
          <p className="text-muted-foreground">{t('pages.myBookings.lead')}</p>
        </div>
        {!!currentData?.total && <FindTutorButton className="hidden md:inline-flex" />}
      </div>
      {content}
    </div>
  )
}
