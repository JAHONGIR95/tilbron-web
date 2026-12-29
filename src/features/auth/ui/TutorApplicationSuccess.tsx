import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Check } from 'lucide-react'

import { ROUTES } from '@/shared/config'
import { formatMoney } from '@/shared/lib'
import { Button } from '@/shared/ui/button'
import { Card } from '@/shared/ui/card'

type TutorApplicationSuccessProps = {
  fullName: string
  subjectName: string
  pricePerHourTiyin: number
}

/** "Arizangiz qabul qilindi" card from Register-success.dc. Focus moves to its heading. */
export function TutorApplicationSuccess({ fullName, subjectName, pricePerHourTiyin }: TutorApplicationSuccessProps) {
  const { t } = useTranslation()
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    headingRef.current?.focus()
  }, [])

  return (
    <Card className="w-full max-w-[480px] items-center gap-5 p-5 text-center sm:p-8">
      <div
        aria-hidden
        className="grid size-14 place-items-center rounded-full bg-status-completed text-status-completed-foreground"
      >
        <Check className="size-7" />
      </div>
      <div className="flex flex-col gap-2">
        <h1 ref={headingRef} tabIndex={-1} className="text-2xl font-bold tracking-tight outline-none">
          {t('auth.success.title')}
        </h1>
        <p className="text-muted-foreground">{t('auth.success.description')}</p>
      </div>
      <dl className="grid w-full grid-cols-[auto_1fr] gap-x-4 gap-y-1 rounded-md bg-muted px-4 py-3 text-left text-sm">
        <dt className="text-muted-foreground">{t('auth.success.name')}</dt>
        <dd className="font-medium">{fullName}</dd>
        <dt className="text-muted-foreground">{t('auth.success.subject')}</dt>
        <dd className="font-medium">{subjectName}</dd>
        <dt className="text-muted-foreground">{t('auth.success.price')}</dt>
        <dd className="font-medium tabular-nums">
          {formatMoney(pricePerHourTiyin)} {t('common.perHour')}
        </dd>
      </dl>
      <Button asChild size="lg" className="w-full">
        <Link to={ROUTES.home}>{t('auth.success.home')}</Link>
      </Button>
    </Card>
  )
}
