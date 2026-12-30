import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Navigate, useSearchParams } from 'react-router'
import { CalendarCheck } from 'lucide-react'

import { ADMIN_BOOKINGS_PAGE_SIZE, useGetBookingsQuery } from '@/entities/booking'
import { useGetSubjectsQuery } from '@/entities/subject'
import { ROUTES } from '@/shared/config'
import { parsePositiveInt, useMediaQuery, useNow } from '@/shared/lib'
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
import { PendingLabel } from '@/shared/ui/pending-label'
import { ErrorState } from '@/shared/ui/state-views'

import { LessonCards } from './LessonCards'
import { LessonsSkeleton } from './LessonsSkeleton'
import { LessonsTable } from './LessonsTable'

export function AdminBookingsPage() {
  const { t } = useTranslation()
  const [searchParams] = useSearchParams()
  const page = parsePositiveInt(searchParams.get('page')) ?? 1
  const headingRef = useRef<HTMLHeadingElement>(null)
  // Only one of the two views is in the DOM: the table needs the full 1280 px layout.
  const asTable = useMediaQuery('(min-width: 80rem)')
  const now = useNow()

  // The header keeps the first page cached, so opening the page has to ask again.
  const bookings = useGetBookingsQuery(
    { status: 'confirmed', page, limit: ADMIN_BOOKINGS_PAGE_SIZE },
    { refetchOnMountOrArgChange: true },
  )
  const subjects = useGetSubjectsQuery()
  const { currentData } = bookings

  // Without scrolling: the admin may be working far down the list.
  const focusHeading = () => headingRef.current?.focus({ preventScroll: true })

  const refresh = async () => {
    const { data } = await bookings.refetch()
    // The list replaces the empty state together with the focused button.
    if (data?.total) focusHeading()
  }

  let content
  // Data first: a failed background refetch keeps the list on screen.
  if (currentData && subjects.data) {
    if (currentData.items.length === 0 && currentData.total > 0) {
      // ?page= past the end, e.g. after the last row of the last page was answered.
      content = <Navigate to={ROUTES.adminBookings} replace />
    } else if (currentData.total === 0) {
      content = (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <CalendarCheck />
            </EmptyMedia>
            <EmptyTitle>{t('pages.adminBookings.emptyTitle')}</EmptyTitle>
            <EmptyDescription>{t('pages.adminBookings.emptyDescription')}</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="md:h-10 md:text-sm"
              aria-busy={bookings.isFetching || undefined}
              onClick={() => void refresh()}
            >
              <PendingLabel pending={bookings.isFetching}>{t('pages.adminBookings.refresh')}</PendingLabel>
            </Button>
          </EmptyContent>
        </Empty>
      )
    } else {
      const View = asTable ? LessonsTable : LessonCards
      const totalPages = Math.ceil(currentData.total / ADMIN_BOOKINGS_PAGE_SIZE)
      content = (
        <>
          <View
            items={currentData.items}
            total={currentData.total}
            now={now}
            subjectName={(id) => subjects.data?.find((s) => s.id === id)?.name ?? t('tutor.unknownSubject')}
            onCompleted={focusHeading}
          />
          {totalPages > 1 && <PagePagination page={page} totalPages={totalPages} />}
        </>
      )
    }
  } else if ((bookings.isError && !bookings.isFetching) || subjects.isError) {
    const retry = () => {
      if (bookings.isError) void bookings.refetch()
      if (subjects.isError) void subjects.refetch()
    }
    content = <ErrorState title={t('pages.adminBookings.error')} onRetry={retry} />
  } else {
    content = (
      <div aria-busy="true" aria-label={t('pages.adminBookings.loading')}>
        <LessonsSkeleton asTable={asTable} />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-8 pt-2 md:pt-4">
      <div className="flex flex-col gap-2">
        <h1 ref={headingRef} tabIndex={-1} className="text-3xl font-bold tracking-tight outline-none">
          {t('pages.adminBookings.title')}
        </h1>
        <p className="max-w-prose text-muted-foreground">{t('pages.adminBookings.lead')}</p>
      </div>
      {content}
    </div>
  )
}
