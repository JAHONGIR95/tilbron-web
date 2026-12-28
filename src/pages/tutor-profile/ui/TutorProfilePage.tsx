import { useTranslation } from 'react-i18next'

// Placeholder: the screen is built in F3.
export function TutorProfilePage() {
  const { t } = useTranslation()

  return <h1 className="text-3xl font-bold tracking-tight">{t('pages.tutorProfile.title')}</h1>
}
