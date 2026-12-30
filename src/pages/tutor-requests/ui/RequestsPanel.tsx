import { useTranslation } from 'react-i18next'
import { Navigate } from 'react-router'
import { Calendar, Inbox } from 'lucide-react'

import { type BookingListItem, REQUESTS_PAGE_SIZE } from '@/entities/booking'
import type { Paginated } from '@/shared/lib'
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

import { RequestCards } from './RequestCards'
import { RequestsSkeleton } from './RequestsSkeleton'
import { RequestsTable } from './RequestsTable'
import type { RequestsViewProps } from './types'

type RequestsPanelProps = Omit<RequestsViewProps, 'items'> & {
  /** Undefined while this page of the tab loads. */
  data: Paginated<BookingListItem> | undefined
  isError: boolean
  onRetry: () => void
  page: number
  asTable: boolean
  onShowOther: () => void
}

/** Soonest lesson first; the API sends the newest startsAt first. */
const bySoonest = (a: BookingListItem, b: BookingListItem) => Date.parse(a.startsAt) - Date.parse(b.startsAt)

/** Content of one tab in its four states: data, empty, error, loading. */
export function RequestsPanel({
  data,
  isError,
  onRetry,
  page,
  asTable,
  onShowOther,
  ...view
}: RequestsPanelProps) {
  const { t } = useTranslation()
  const { tab } = view

  // Data first: a failed background refetch keeps the list on screen.
  if (data) {
    // ?page= past the end, e.g. after the last request of the last page was answered.
    if (data.items.length === 0 && data.total > 0) return <Navigate to={{ search: `?tab=${tab}` }} replace />

    if (data.total === 0) {
      return (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">{tab === 'pending' ? <Inbox /> : <Calendar />}</EmptyMedia>
            <EmptyTitle>{t(`pages.tutorRequests.${tab}.emptyTitle`)}</EmptyTitle>
            <EmptyDescription>{t(`pages.tutorRequests.${tab}.emptyDescription`)}</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button type="button" variant="outline" size="lg" className="md:h-10 md:text-sm" onClick={onShowOther}>
              {t(`pages.tutorRequests.${tab}.showOther`)}
            </Button>
          </EmptyContent>
        </Empty>
      )
    }

    const View = asTable ? RequestsTable : RequestCards
    const totalPages = Math.ceil(data.total / REQUESTS_PAGE_SIZE)
    return (
      <div className="flex flex-col gap-8">
        <View {...view} items={data.items.toSorted(bySoonest)} />
        {totalPages > 1 && <PagePagination page={page} totalPages={totalPages} />}
      </div>
    )
  }

  if (isError) return <ErrorState title={t('pages.tutorRequests.error')} onRetry={onRetry} />

  return (
    <div aria-busy="true" aria-label={t('pages.tutorRequests.loading')}>
      <RequestsSkeleton asTable={asTable} />
    </div>
  )
}
