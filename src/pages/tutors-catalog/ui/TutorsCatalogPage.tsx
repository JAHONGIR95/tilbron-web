import { useTranslation } from 'react-i18next'
import { Search } from 'lucide-react'

import { useGetSubjectsQuery } from '@/entities/subject'
import { TutorCard, TutorCardSkeleton, useGetTutorsQuery } from '@/entities/tutor'
import { hasActiveFilters, toTutorsQuery, TutorFilters, useTutorFilters } from '@/features/tutor-filters'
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
import { Skeleton } from '@/shared/ui/skeleton'
import { ErrorState } from '@/shared/ui/state-views'

const PAGE_SIZE = 12
const SKELETON_COUNT = 6
const gridClass = 'grid gap-4 md:grid-cols-2 md:gap-6 lg:grid-cols-3'

export function TutorsCatalogPage() {
  const { t } = useTranslation()
  const { filters, page, setFilters, clearFilters } = useTutorFilters()
  const subjects = useGetSubjectsQuery()
  // currentData is undefined while new filters/page load, so the skeleton shows
  // instead of the previous page's tutors.
  const { currentData, isFetching, isError, refetch } = useGetTutorsQuery(
    toTutorsQuery(filters, page, PAGE_SIZE),
  )
  const subjectName = (id: number) => subjects.data?.find((s) => s.id === id)?.name

  const loading = (isFetching && !currentData) || subjects.isLoading
  const totalPages = currentData ? Math.ceil(currentData.total / PAGE_SIZE) : 0

  let content
  if ((isError && !isFetching) || subjects.isError) {
    const retry = () => {
      if (isError) void refetch()
      if (subjects.isError) void subjects.refetch()
    }
    content = <ErrorState title={t('catalog.error')} onRetry={retry} />
  } else if (loading || !currentData) {
    content = (
      <div aria-busy="true" aria-label={t('catalog.loading')} className={gridClass}>
        {Array.from({ length: SKELETON_COUNT }, (_, index) => (
          <TutorCardSkeleton key={index} />
        ))}
      </div>
    )
  } else if (currentData.items.length === 0) {
    const pastTheEnd = currentData.total > 0
    const filtered = hasActiveFilters(filters)
    content = (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Search />
          </EmptyMedia>
          <EmptyTitle>{pastTheEnd ? t('catalog.emptyPageTitle') : t('catalog.emptyTitle')}</EmptyTitle>
          <EmptyDescription>
            {pastTheEnd ? t('catalog.emptyPage') : filtered ? t('catalog.emptyFiltered') : t('catalog.emptyAll')}
          </EmptyDescription>
        </EmptyHeader>
        {(pastTheEnd || filtered) && (
          <EmptyContent>
            {pastTheEnd ? (
              // An empty patch keeps the filters and drops ?page=.
              <Button type="button" variant="outline" onClick={() => setFilters({})}>
                {t('catalog.firstPage')}
              </Button>
            ) : (
              <Button type="button" variant="outline" onClick={clearFilters}>
                {t('filters.clear')}
              </Button>
            )}
          </EmptyContent>
        )}
      </Empty>
    )
  } else {
    content = (
      <>
        <ul className={gridClass}>
          {currentData.items.map((tutor) => (
            <li key={tutor.id}>
              <TutorCard tutor={tutor} subjectName={subjectName(tutor.subjectId)} />
            </li>
          ))}
        </ul>
        {totalPages > 1 && <PagePagination page={page} totalPages={totalPages} />}
      </>
    )
  }

  return (
    <div className="flex flex-col gap-5 pt-2 md:gap-6 md:pt-4">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight">{t('catalog.title')}</h1>
        <div aria-live="polite" className="flex min-h-6 items-center text-muted-foreground">
          {currentData && !isFetching ? (
            t('catalog.count', { total: currentData.total })
          ) : loading ? (
            <Skeleton aria-hidden className="h-4 w-40 rounded-sm" />
          ) : null}
        </div>
      </div>

      <TutorFilters
        value={filters}
        subjects={subjects.data ?? []}
        subjectsLoading={subjects.isLoading}
        onChange={setFilters}
        onClear={clearFilters}
      />

      {content}
    </div>
  )
}
