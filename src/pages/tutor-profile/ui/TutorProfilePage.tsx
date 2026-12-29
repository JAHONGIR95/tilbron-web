import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'
import { ChevronLeft } from 'lucide-react'

import { useGetSubjectsQuery } from '@/entities/subject'
import { useGetTutorQuery, useGetTutorSlotsQuery } from '@/entities/tutor'
import { ROUTES } from '@/shared/config'
import { isNotFoundError } from '@/shared/lib'
import { Button } from '@/shared/ui/button'
import { Card } from '@/shared/ui/card'
import { Skeleton } from '@/shared/ui/skeleton'
import { ErrorState, NotFoundView } from '@/shared/ui/state-views'

import { SlotsPanel } from './SlotsPanel'
import { TutorDetails, TutorDetailsSkeleton } from './TutorDetails'

function parseTutorId(raw: string | undefined): number | undefined {
  return raw && /^\d+$/.test(raw) && Number(raw) > 0 ? Number(raw) : undefined
}

function TutorNotFound() {
  const { t } = useTranslation()
  return <NotFoundView title={t('profile.notFoundTitle')} description={t('profile.notFoundDescription')} />
}

function TutorProfile({ tutorId }: { tutorId: number }) {
  const { t } = useTranslation()
  const tutor = useGetTutorQuery(tutorId)
  const subjects = useGetSubjectsQuery()
  // Start slots together with the tutor; SlotsPanel reuses this cached request.
  useGetTutorSlotsQuery(tutorId)

  if (tutor.isError && isNotFoundError(tutor.error)) return <TutorNotFound />

  const backLink = (
    <Button asChild variant="ghost" className="-ml-3 self-start">
      <Link to={ROUTES.tutorsCatalog}>
        <ChevronLeft aria-hidden />
        {t('profile.back')}
      </Link>
    </Button>
  )

  if (tutor.isError || subjects.isError) {
    const retry = () => {
      if (tutor.isError) void tutor.refetch()
      if (subjects.isError) void subjects.refetch()
    }
    return (
      <div className="flex flex-col gap-4">
        {backLink}
        <ErrorState
          headingLevel={1}
          title={t('profile.error')}
          onRetry={retry}
          actions={
            <Button asChild variant="ghost">
              <Link to={ROUTES.tutorsCatalog}>{t('profile.backToList')}</Link>
            </Button>
          }
        />
      </div>
    )
  }

  if (!tutor.data || subjects.isLoading) {
    return (
      <div className="flex flex-col gap-4">
        {backLink}
        <div
          aria-busy="true"
          aria-label={t('profile.loading')}
          className="flex flex-col items-start gap-4 lg:flex-row lg:gap-8"
        >
          <div className="w-full min-w-0 flex-1">
            <TutorDetailsSkeleton />
          </div>
          <Card aria-hidden className="w-full shrink-0 gap-5 p-6 sm:gap-5 lg:w-[420px]">
            <Skeleton className="h-6 w-36 rounded-sm" />
            <Skeleton className="h-10" />
            <Skeleton className="h-10" />
            <Skeleton className="h-11" />
          </Card>
        </div>
      </div>
    )
  }

  const subjectName = subjects.data?.find((s) => s.id === tutor.data?.subjectId)?.name

  return (
    <div className="flex flex-col gap-4">
      {backLink}
      <div className="flex flex-col items-start gap-4 lg:flex-row lg:gap-8">
        <div className="w-full min-w-0 flex-1">
          <TutorDetails tutor={tutor.data} subjectName={subjectName} />
        </div>
        <SlotsPanel tutorId={tutorId} tutorName={tutor.data.fullName} />
      </div>
    </div>
  )
}

export function TutorProfilePage() {
  const { tutorId } = useParams()
  const id = parseTutorId(tutorId)

  if (id === undefined) return <TutorNotFound />
  // key: a new tutor starts with a fresh slot selection.
  return <TutorProfile key={id} tutorId={id} />
}
