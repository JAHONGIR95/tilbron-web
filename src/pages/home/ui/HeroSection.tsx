import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'

import { TutorPrice } from '@/entities/tutor'
import { ROUTES } from '@/shared/config'
import { cn, formatDate, formatTime } from '@/shared/lib'
import { Badge } from '@/shared/ui/badge'
import { Button, buttonVariants } from '@/shared/ui/button'
import { Card } from '@/shared/ui/card'
import { PageContainer } from '@/shared/ui/page-container'
import { Separator } from '@/shared/ui/separator'
import { UserAvatar } from '@/shared/ui/user-avatar'

// Decorative preview of a tutor profile (desktop only, hidden from assistive tech).
const PREVIEW_PRICE_TIYIN = 15_000_000
const PREVIEW_SLOTS = [
  '2027-01-18T05:00:00.000Z',
  '2027-01-18T06:00:00.000Z',
  '2027-01-18T09:00:00.000Z',
  '2027-01-18T11:00:00.000Z',
]

function HeroPreview() {
  const { t } = useTranslation()
  const name = t('home.hero.preview.name')

  return (
    <div aria-hidden className="relative hidden h-[400px] w-[460px] flex-none lg:block">
      <div className="absolute top-0 right-0 size-80 rounded-full bg-accent" />
      <div className="absolute right-6 bottom-4 size-18 rounded-full bg-brand-apricot" />
      <Card className="absolute top-12 left-0 w-[380px] gap-4 p-5 shadow-lg sm:gap-4 sm:py-5">
        <div className="flex items-center gap-3">
          <UserAvatar fullName={name} />
          <div>
            <div className="text-lg font-semibold">{name}</div>
            <Badge variant="secondary" className="mt-0.5">
              {t('home.hero.preview.subject')}
            </Badge>
          </div>
        </div>
        <TutorPrice tiyin={PREVIEW_PRICE_TIYIN} />
        <Separator />
        <div className="font-semibold">{formatDate(PREVIEW_SLOTS[0])}</div>
        <div className="flex flex-wrap gap-2">
          {PREVIEW_SLOTS.map((iso, index) => (
            <span
              key={iso}
              className={cn(
                buttonVariants({ variant: index === 0 ? 'default' : 'outline' }),
                'pointer-events-none min-w-[76px] px-3 tabular-nums',
              )}
            >
              {formatTime(iso)}
            </span>
          ))}
        </div>
        <span className={cn(buttonVariants(), 'pointer-events-none w-full')}>
          {t('home.hero.preview.book')}
        </span>
      </Card>
    </div>
  )
}

export function HeroSection() {
  const { t } = useTranslation()

  return (
    <section aria-labelledby="hero-title">
      <PageContainer className="flex flex-col items-center justify-between gap-12 py-10 lg:flex-row lg:py-16">
        <div className="flex max-w-[580px] flex-col gap-5">
          <Badge variant="secondary">{t('home.hero.badge')}</Badge>
          <h1 id="hero-title" className="text-3xl font-bold tracking-tight md:text-4xl">
            {t('home.hero.title')}
          </h1>
          <p className="text-lg text-muted-foreground">{t('home.hero.lead')}</p>
          <div className="mt-2 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link to={ROUTES.tutorsCatalog}>{t('home.hero.browse')}</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to={`${ROUTES.register}?role=tutor`}>{t('home.hero.becomeTutor')}</Link>
            </Button>
          </div>
        </div>
        <HeroPreview />
      </PageContainer>
    </section>
  )
}
