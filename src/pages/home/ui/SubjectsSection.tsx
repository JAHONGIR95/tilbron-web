import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'

import { useGetSubjectsQuery } from '@/entities/subject'
import { FILTER_PARAMS } from '@/features/tutor-filters'
import { ROUTES } from '@/shared/config'
import { Button } from '@/shared/ui/button'
import { PageContainer } from '@/shared/ui/page-container'
import { Skeleton } from '@/shared/ui/skeleton'
import { ErrorState } from '@/shared/ui/state-views'

const SKELETON_WIDTHS = ['w-24', 'w-28', 'w-20', 'w-20', 'w-24', 'w-44', 'w-20', 'w-28', 'w-16']

export function SubjectsSection() {
  const { t } = useTranslation()
  const { data: subjects, isLoading, isError, refetch } = useGetSubjectsQuery()

  let content
  if (isLoading) {
    content = (
      <div aria-busy="true" aria-label={t('home.subjects.loading')} className="mt-2 flex flex-wrap gap-2">
        {SKELETON_WIDTHS.map((width, index) => (
          <Skeleton key={index} aria-hidden className={`h-10 ${width}`} />
        ))}
      </div>
    )
  } else if (isError) {
    content = <ErrorState headingLevel={3} title={t('home.subjects.error')} onRetry={() => void refetch()} />
  } else if (!subjects?.length) {
    content = <p className="text-muted-foreground">{t('home.subjects.empty')}</p>
  } else {
    content = (
      <ul className="mt-2 flex flex-wrap gap-2">
        {subjects.map((subject) => (
          <li key={subject.id}>
            <Button asChild variant="outline">
              <Link to={`${ROUTES.tutorsCatalog}?${FILTER_PARAMS.subjectId}=${subject.id}`}>{subject.name}</Link>
            </Button>
          </li>
        ))}
      </ul>
    )
  }

  return (
    <section aria-labelledby="subjects-title">
      <PageContainer className="flex flex-col gap-4 pb-12 lg:pb-16">
        <h2 id="subjects-title" className="text-2xl font-semibold tracking-tight">
          {t('home.subjects.title')}
        </h2>
        <p className="text-muted-foreground">{t('home.subjects.lead')}</p>
        {content}
      </PageContainer>
    </section>
  )
}
