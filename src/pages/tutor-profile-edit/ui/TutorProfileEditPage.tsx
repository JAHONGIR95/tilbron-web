import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { TriangleAlert } from 'lucide-react'

import { useGetSubjectsQuery } from '@/entities/subject'
import { type Tutor, TutorCard, useGetMyTutorProfileQuery } from '@/entities/tutor'
import { EditTutorProfile, type TutorProfileDraft } from '@/features/edit-tutor-profile'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/alert'
import { Badge } from '@/shared/ui/badge'
import { Card } from '@/shared/ui/card'
import { Separator } from '@/shared/ui/separator'
import { ErrorState } from '@/shared/ui/state-views'
import { UserAvatar } from '@/shared/ui/user-avatar'

import { ProfileSkeleton } from './ProfileSkeleton'

function ProfileEditor({ tutor, subjectName }: { tutor: Tutor; subjectName: string }) {
  const { t } = useTranslation()
  const previewId = useId()
  const [draft, setDraft] = useState<TutorProfileDraft | null>(null)

  // Typed values; a price that is not valid yet falls back to the saved one.
  const preview: Tutor = {
    ...tutor,
    bio: draft?.bio ?? tutor.bio,
    pricePerHourTiyin: draft?.pricePerHourTiyin ?? tutor.pricePerHourTiyin,
  }

  return (
    <div className="flex items-start gap-10">
      <div className="flex max-w-[680px] min-w-0 flex-1 flex-col gap-6">
        {!tutor.isApproved && (
          <Alert variant="destructive" className="p-4 shadow-sm">
            <TriangleAlert aria-hidden />
            <AlertTitle className="text-base text-foreground">{t('pages.tutorProfileEdit.notApprovedTitle')}</AlertTitle>
            <AlertDescription className="text-muted-foreground">
              {t('pages.tutorProfileEdit.notApprovedDescription')}
            </AlertDescription>
          </Alert>
        )}
        <Card className="gap-5 p-5 sm:gap-5 sm:p-6">
          <div className="flex items-center gap-4">
            <UserAvatar fullName={tutor.fullName} className="size-14" fallbackClassName="text-xl" />
            <div className="flex min-w-0 flex-col gap-1">
              <span className="text-lg font-semibold wrap-anywhere">{tutor.fullName}</span>
              <Badge variant="secondary">{subjectName}</Badge>
            </div>
          </div>
          <Separator />
          <EditTutorProfile tutor={tutor} onDraftChange={setDraft} />
        </Card>
      </div>
      <aside aria-labelledby={previewId} className="hidden w-90 shrink-0 flex-col gap-3 lg:flex">
        <h2 id={previewId} className="text-sm font-medium text-muted-foreground">
          {t('pages.tutorProfileEdit.preview')}
        </h2>
        <TutorCard tutor={preview} subjectName={subjectName} headingLevel={3} showProfileLink={tutor.isApproved} />
        <p className="text-xs text-muted-foreground">
          {t(tutor.isApproved ? 'pages.tutorProfileEdit.previewApproved' : 'pages.tutorProfileEdit.previewNotApproved')}
        </p>
      </aside>
    </div>
  )
}

export function TutorProfileEditPage() {
  const { t } = useTranslation()
  // The header keeps the profile cached, so ask again: the admin may have approved it meanwhile.
  const { data: tutor, isError, isFetching, refetch } = useGetMyTutorProfileQuery(undefined, {
    refetchOnMountOrArgChange: true,
  })
  const subjects = useGetSubjectsQuery()

  let content
  // The subject is only shown here, so its error does not block the form.
  if (tutor && !subjects.isLoading) {
    const subjectName = subjects.data?.find(({ id }) => id === tutor.subjectId)?.name ?? t('tutor.unknownSubject')
    content = <ProfileEditor tutor={tutor} subjectName={subjectName} />
  } else if (isError && !isFetching) {
    content = <ErrorState title={t('pages.tutorProfileEdit.error')} onRetry={() => void refetch()} />
  } else {
    content = (
      <div aria-busy="true" aria-label={t('pages.tutorProfileEdit.loading')}>
        <ProfileSkeleton />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6 pt-2 md:gap-8 md:pt-4">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">{t('pages.tutorProfileEdit.title')}</h1>
        <p className="text-muted-foreground">{t('pages.tutorProfileEdit.lead')}</p>
      </div>
      {content}
    </div>
  )
}
