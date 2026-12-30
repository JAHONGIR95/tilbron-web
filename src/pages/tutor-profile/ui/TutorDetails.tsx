import { useTranslation } from 'react-i18next'

import { TutorPrice, type Tutor } from '@/entities/tutor'
import { Badge } from '@/shared/ui/badge'
import { Card } from '@/shared/ui/card'
import { Skeleton } from '@/shared/ui/skeleton'
import { UserAvatar } from '@/shared/ui/user-avatar'

type TutorDetailsProps = {
  tutor: Tutor
  subjectName?: string
}

export function TutorDetails({ tutor, subjectName }: TutorDetailsProps) {
  const { t } = useTranslation()
  const paragraphs = tutor.bio.split(/\n\s*\n/).filter(Boolean)

  return (
    <Card className="gap-6 p-6 sm:gap-6 sm:p-6">
      <div className="flex items-center gap-5">
        <UserAvatar
          fullName={tutor.fullName}
          className="size-16 lg:size-22"
          fallbackClassName="text-xl lg:text-[28px]"
        />
        <div className="flex min-w-0 flex-col gap-1.5">
          <h1 className="text-2xl font-bold tracking-tight lg:text-3xl">{tutor.fullName}</h1>
          <Badge variant="secondary">{subjectName ?? t('tutor.unknownSubject')}</Badge>
          <TutorPrice tiyin={tutor.pricePerHourTiyin} />
        </div>
      </div>
      <div className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold">{t('profile.about')}</h2>
        {paragraphs.map((paragraph, index) => (
          <p key={index} className="max-w-prose">
            {paragraph}
          </p>
        ))}
      </div>
    </Card>
  )
}

export function TutorDetailsSkeleton() {
  return (
    <Card aria-hidden className="gap-6 p-6 sm:gap-6 sm:p-6">
      <div className="flex items-center gap-5">
        <Skeleton className="size-16 shrink-0 rounded-full lg:size-22" />
        <div className="flex grow flex-col gap-2.5">
          <Skeleton className="h-7 w-[70%] rounded-sm" />
          <Skeleton className="h-5 w-22 rounded-sm" />
          <Skeleton className="h-6 w-40 rounded-sm" />
        </div>
      </div>
      <div className="flex flex-col gap-2.5">
        <Skeleton className="mb-1 h-5.5 w-36 rounded-sm" />
        <Skeleton className="h-3.5 rounded-sm" />
        <Skeleton className="h-3.5 rounded-sm" />
        <Skeleton className="h-3.5 w-[85%] rounded-sm" />
        <Skeleton className="h-3.5 w-[60%] rounded-sm" />
      </div>
    </Card>
  )
}
