import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Navigate, useSearchParams } from 'react-router'
import { UserCheck } from 'lucide-react'

import { useGetSubjectsQuery } from '@/entities/subject'
import { PENDING_TUTORS_PAGE_SIZE, useGetPendingTutorsQuery } from '@/entities/tutor'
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
import { PendingLabel } from '@/shared/ui/pending-label'
import { ErrorState } from '@/shared/ui/state-views'

import { PendingTutorCards } from './PendingTutorCards'
import { PendingTutorsSkeleton } from './PendingTutorsSkeleton'
import { PendingTutorsTable } from './PendingTutorsTable'

export function AdminTutorsPage() {
  const { t } = useTranslation()
  const [searchParams] = useSearchParams()
  const page = parsePositiveInt(searchParams.get('page')) ?? 1
  const headingRef = useRef<HTMLHeadingElement>(null)
  // Only one of the two views is in the DOM: the table needs the full 1280 px layout.
  const asTable = useMediaQuery('(min-width: 80rem)')

  // The header keeps the first page cached, so opening the page has to ask again.
  const tutors = useGetPendingTutorsQuery(
    { page, limit: PENDING_TUTORS_PAGE_SIZE },
    { refetchOnMountOrArgChange: true },
  )
  const subjects = useGetSubjectsQuery()
  const { currentData } = tutors

  // Without scrolling: the admin may be working far down the list.
  const focusHeading = () => headingRef.current?.focus({ preventScroll: true })

  const refresh = async () => {
    const { data } = await tutors.refetch()
    // The list replaces the empty state together with the focused button.
    if (data?.total) focusHeading()
  }

  let content
  // Data first: a failed background refetch keeps the list on screen.
  if (currentData && subjects.data) {
    if (currentData.items.length === 0 && currentData.total > 0) {
      // ?page= past the end, e.g. after the last row of the last page was answered.
      content = <Navigate to={ROUTES.adminTutors} replace />
    } else if (currentData.total === 0) {
      content = (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <UserCheck />
            </EmptyMedia>
            <EmptyTitle>{t('pages.adminTutors.emptyTitle')}</EmptyTitle>
            <EmptyDescription>{t('pages.adminTutors.emptyDescription')}</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="md:h-10 md:text-sm"
              aria-busy={tutors.isFetching || undefined}
              onClick={() => void refresh()}
            >
              <PendingLabel pending={tutors.isFetching}>{t('pages.adminTutors.refresh')}</PendingLabel>
            </Button>
          </EmptyContent>
        </Empty>
      )
    } else {
      const View = asTable ? PendingTutorsTable : PendingTutorCards
      const totalPages = Math.ceil(currentData.total / PENDING_TUTORS_PAGE_SIZE)
      content = (
        <>
          <View
            items={currentData.items}
            total={currentData.total}
            subjectName={(id) => subjects.data?.find((s) => s.id === id)?.name ?? t('tutor.unknownSubject')}
            onApproved={focusHeading}
          />
          {totalPages > 1 && <PagePagination page={page} totalPages={totalPages} />}
        </>
      )
    }
  } else if ((tutors.isError && !tutors.isFetching) || subjects.isError) {
    const retry = () => {
      if (tutors.isError) void tutors.refetch()
      if (subjects.isError) void subjects.refetch()
    }
    content = <ErrorState title={t('pages.adminTutors.error')} onRetry={retry} />
  } else {
    content = (
      <div aria-busy="true" aria-label={t('pages.adminTutors.loading')}>
        <PendingTutorsSkeleton asTable={asTable} />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-8 pt-2 md:pt-4">
      <div className="flex flex-col gap-2">
        <h1 ref={headingRef} tabIndex={-1} className="text-3xl font-bold tracking-tight outline-none">
          {t('pages.adminTutors.title')}
        </h1>
        <p className="max-w-prose text-muted-foreground">{t('pages.adminTutors.lead')}</p>
      </div>
      {content}
    </div>
  )
}
