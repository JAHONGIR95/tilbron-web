import { useTranslation } from 'react-i18next'

import { PageContainer } from '@/shared/ui/page-container'

export function Footer() {
  const { t } = useTranslation()

  return (
    <footer className="border-t border-border">
      <PageContainer className="flex flex-col justify-between gap-3 py-8 md:flex-row">
        <div className="flex flex-col gap-1">
          <span className="text-lg font-bold tracking-tight">{t('common.brand')}</span>
          <span className="text-sm text-muted-foreground">{t('footer.about')}</span>
        </div>
        <span className="text-sm text-muted-foreground">
          {t('footer.copyright', { year: new Date().getFullYear() })}
        </span>
      </PageContainer>
    </footer>
  )
}
