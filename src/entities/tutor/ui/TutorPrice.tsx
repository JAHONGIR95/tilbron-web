import { useTranslation } from 'react-i18next'

import { cn, formatMoney } from '@/shared/lib'

type TutorPriceProps = {
  tiyin: number
  className?: string
}

/** "150 000 soʻm / soat" — price style from the design system. */
export function TutorPrice({ tiyin, className }: TutorPriceProps) {
  const { t } = useTranslation()

  return (
    <p className={cn('flex items-baseline gap-1 tabular-nums', className)}>
      <strong className="text-xl font-bold">{formatMoney(tiyin)}</strong>
      <span className="text-sm text-muted-foreground">{t('common.perHour')}</span>
    </p>
  )
}
