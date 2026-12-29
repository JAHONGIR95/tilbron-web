import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'

import { ROUTES } from '@/shared/config'
import { Button } from '@/shared/ui/button'
import { PageContainer } from '@/shared/ui/page-container'

export function CtaSection() {
  const { t } = useTranslation()

  return (
    <section aria-labelledby="cta-title">
      <PageContainer className="py-12 lg:py-16">
        <div className="flex flex-col justify-between gap-6 rounded-xl bg-secondary p-6 text-secondary-foreground lg:flex-row lg:items-center lg:p-12">
          <div className="flex max-w-[620px] flex-col gap-2">
            <h2 id="cta-title" className="text-2xl font-semibold tracking-tight">
              {t('home.cta.title')}
            </h2>
            <p>{t('home.cta.text')}</p>
          </div>
          <div className="flex flex-none flex-col gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link to={ROUTES.register}>{t('home.cta.register')}</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to={ROUTES.login}>{t('home.cta.login')}</Link>
            </Button>
          </div>
        </div>
      </PageContainer>
    </section>
  )
}
