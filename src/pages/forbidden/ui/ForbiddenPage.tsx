import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Lock } from 'lucide-react'

import { ROUTES } from '@/shared/config'
import { Button } from '@/shared/ui/button'

/** Shown for any role that has no access, so the text does not name one. */
export function ForbiddenPage() {
  const { t } = useTranslation()

  return (
    <div className="mx-auto flex w-full max-w-[520px] flex-col items-center gap-3 pt-14 text-center md:pt-24">
      <div
        aria-hidden
        className="mb-1 grid size-16 place-items-center rounded-full bg-accent text-accent-foreground"
      >
        <Lock className="size-7" />
      </div>
      <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">{t('pages.forbidden.code')}</p>
      <h1 className="text-3xl font-bold tracking-tight">{t('pages.forbidden.title')}</h1>
      <p className="max-w-[42ch] text-muted-foreground">{t('pages.forbidden.description')}</p>
      <div className="mt-3 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
        <Button asChild size="lg">
          <Link to={ROUTES.home}>{t('pages.forbidden.home')}</Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link to={ROUTES.login}>{t('pages.forbidden.otherAccount')}</Link>
        </Button>
      </div>
    </div>
  )
}
