import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { ArrowRight, Users } from 'lucide-react'

import { useGetSubjectsQuery } from '@/entities/subject'
import { TutorCard, TutorCardSkeleton, useGetTutorsQuery } from '@/entities/tutor'
import { ROUTES } from '@/shared/config'
import { Button } from '@/shared/ui/button'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/shared/ui/empty'
import { PageContainer } from '@/shared/ui/page-container'
import { ErrorState } from '@/shared/ui/state-views'

const FEATURED_LIMIT = 6
const gridClass = 'grid gap-4 md:grid-cols-2 md:gap-6 lg:grid-cols-3'

export function FeaturedTutorsSection() {
  const { t } = useTranslation()
  const tutors = useGetTutorsQuery({ limit: FEATURED_LIMIT })
  const subjects = useGetSubjectsQuery()
  const subjectName = (id: number) => subjects.data?.find((s) => s.id === id)?.name

  let content
  if (tutors.isLoading || subjects.isLoading) {
    content = (
      <div aria-busy="true" aria-label={t('home.tutors.loading')} className={gridClass}>
        {Array.from({ length: FEATURED_LIMIT }, (_, index) => (
          <TutorCardSkeleton key={index} />
        ))}
      </div>
    )
  } else if (tutors.isError || subjects.isError) {
    const retry = () => {
      if (tutors.isError) void tutors.refetch()
      if (subjects.isError) void subjects.refetch()
    }
    content = <ErrorState headingLevel={3} title={t('home.tutors.error')} onRetry={retry} />
  } else if (!tutors.data?.items.length) {
    content = (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Users />
          </EmptyMedia>
          <EmptyTitle asChild>
            <h3>{t('home.tutors.emptyTitle')}</h3>
          </EmptyTitle>
          <EmptyDescription>{t('home.tutors.emptyDescription')}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  } else {
    content = (
      <ul className={gridClass}>
        {tutors.data.items.map((tutor) => (
          <li key={tutor.id}>
            <TutorCard tutor={tutor} subjectName={subjectName(tutor.subjectId)} headingLevel={3} />
          </li>
        ))}
      </ul>
    )
  }

  return (
    <section aria-labelledby="tutors-title">
      <PageContainer className="flex flex-col gap-6 pb-12 lg:pb-16">
        <div className="flex items-center justify-between gap-4">
          <h2 id="tutors-title" className="text-2xl font-semibold tracking-tight">
            {t('home.tutors.title')}
          </h2>
          <Button asChild variant="ghost" className="hidden md:inline-flex">
            <Link to={ROUTES.tutorsCatalog}>
              {t('home.tutors.all')}
              <ArrowRight aria-hidden />
            </Link>
          </Button>
        </div>
        {content}
        <Button asChild variant="outline" size="lg" className="w-full md:hidden">
          <Link to={ROUTES.tutorsCatalog}>{t('home.tutors.all')}</Link>
        </Button>
      </PageContainer>
    </section>
  )
}
