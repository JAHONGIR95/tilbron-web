import { useTranslation } from 'react-i18next'

// Placeholder: the screen is built in F3.
export function AdminStatsPage() {
  const { t } = useTranslation()

  return <h1 className="text-3xl font-bold tracking-tight">{t('pages.adminStats.title')}</h1>
}
