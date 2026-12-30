import { useTranslation } from 'react-i18next'

import { useGetMeQuery } from '@/entities/student'
import { EditStudentName } from '@/features/edit-student-name'
import { Card } from '@/shared/ui/card'
import { Separator } from '@/shared/ui/separator'
import { Skeleton } from '@/shared/ui/skeleton'
import { ErrorState } from '@/shared/ui/state-views'
import { UserAvatar } from '@/shared/ui/user-avatar'

const cardClass = 'max-w-[560px] gap-5 p-5 sm:gap-5 sm:p-6'

function ProfileSkeleton() {
  return (
    <Card aria-hidden className={cardClass}>
      <div className="flex items-center gap-4">
        <Skeleton className="size-14 shrink-0 rounded-full" />
        <div className="flex grow flex-col gap-2">
          <Skeleton className="h-5 w-1/2 rounded-sm" />
          <Skeleton className="h-3.5 w-1/4 rounded-sm" />
        </div>
      </div>
      <Separator />
      {[0, 1].map((field) => (
        <div key={field} className="flex flex-col gap-2">
          <Skeleton className="h-3.5 w-[35%] rounded-sm" />
          <Skeleton className="h-10" />
        </div>
      ))}
      <Skeleton className="h-11 sm:h-10 sm:w-24" />
    </Card>
  )
}

export function StudentProfilePage() {
  const { t } = useTranslation()
  const { data: student, isError, refetch } = useGetMeQuery()

  let content
  if (student) {
    content = (
      <Card className={cardClass}>
        <div className="flex items-center gap-4">
          <UserAvatar fullName={student.fullName} className="size-14" fallbackClassName="text-xl" />
          <div className="flex min-w-0 flex-col">
            <span className="text-lg font-semibold wrap-anywhere">{student.fullName}</span>
            <span className="text-sm text-muted-foreground">{t('student.role')}</span>
          </div>
        </div>
        <Separator />
        <EditStudentName student={student} />
      </Card>
    )
  } else if (isError) {
    content = <ErrorState title={t('pages.studentProfile.error')} onRetry={() => void refetch()} />
  } else {
    content = (
      <div aria-busy="true" aria-label={t('pages.studentProfile.loading')}>
        <ProfileSkeleton />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-8 pt-2 md:pt-4">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">{t('pages.studentProfile.title')}</h1>
        <p className="text-muted-foreground">{t('pages.studentProfile.lead')}</p>
      </div>
      {content}
    </div>
  )
}
