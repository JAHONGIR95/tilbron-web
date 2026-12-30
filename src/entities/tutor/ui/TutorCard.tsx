import { useTranslation } from 'react-i18next'
import { generatePath, Link } from 'react-router'

import { ROUTES } from '@/shared/config'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { Card, CardContent, CardFooter, CardHeader } from '@/shared/ui/card'
import { UserAvatar } from '@/shared/ui/user-avatar'

import type { Tutor } from '../model/types'
import { TutorPrice } from './TutorPrice'

type TutorCardProps = {
  tutor: Tutor
  /** Joined by the page from GET /subjects; undefined while subjects load. */
  subjectName?: string
  /** h3 under a section heading (Home), h2 under the page h1 (Catalog). */
  headingLevel?: 2 | 3
  /** Off where the public profile does not exist yet (tutor waiting for approval). */
  showProfileLink?: boolean
}

export function TutorCard({ tutor, subjectName, headingLevel = 2, showProfileLink = true }: TutorCardProps) {
  const { t } = useTranslation()
  const Heading = `h${headingLevel}` as const

  return (
    <Card className="h-full gap-0 py-0 sm:gap-0 sm:py-0">
      <CardHeader className="px-5 pt-5 sm:px-5">
        <div className="flex items-center gap-3">
          <UserAvatar fullName={tutor.fullName} />
          <div className="min-w-0">
            <Heading className="truncate text-lg font-semibold">{tutor.fullName}</Heading>
            <Badge variant="secondary" className="mt-0.5">
              {subjectName ?? t('tutor.unknownSubject')}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="px-5 py-4 sm:px-5">
        <p className="line-clamp-2 text-sm text-muted-foreground">{tutor.bio}</p>
      </CardContent>
      <CardFooter className="mt-auto flex-col items-stretch gap-3 px-5 pb-5 sm:px-5">
        <TutorPrice tiyin={tutor.pricePerHourTiyin} />
        {showProfileLink && (
          <Button asChild variant="outline" className="w-full">
            <Link
              to={generatePath(ROUTES.tutorProfile, { tutorId: String(tutor.id) })}
              aria-label={t('tutor.viewProfileOf', { name: tutor.fullName })}
            >
              {t('tutor.viewProfile')}
            </Link>
          </Button>
        )}
      </CardFooter>
    </Card>
  )
}
