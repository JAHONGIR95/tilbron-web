import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import { Spinner } from '@/shared/ui/spinner'

/** Button content that turns into a spinner and "Kuting…" while the request runs. */
export function PendingLabel({ pending, children }: { pending: boolean; children: ReactNode }) {
  const { t } = useTranslation()
  if (!pending) return children
  return (
    <>
      <Spinner />
      {t('common.wait')}
    </>
  )
}
