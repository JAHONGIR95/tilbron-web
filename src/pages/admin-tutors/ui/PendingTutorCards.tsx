import { useTranslation } from 'react-i18next'

import { ApproveTutor } from '@/features/approve-tutor'
import { formatMoney, formatShortDateTime } from '@/shared/lib'
import { Card } from '@/shared/ui/card'

import type { TutorsViewProps } from './types'

/** View below the desktop width: one card per application. */
export function PendingTutorCards({ items, total, subjectName, onApproved }: TutorsViewProps) {
  const { t } = useTranslation()

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-muted-foreground">{t('pages.adminTutors.total', { total })}</p>
      <ul aria-label={t('pages.adminTutors.listLabel')} className="grid gap-3 md:grid-cols-2 md:gap-4">
        {items.map((tutor) => {
          const subject = subjectName(tutor.subjectId)
          return (
            <li key={tutor.id}>
              <Card className="h-full gap-4 p-5 sm:gap-4 sm:p-5">
                <div className="flex flex-col gap-1">
                  <h2 className="text-lg font-semibold wrap-anywhere">{tutor.fullName}</h2>
                  <p className="line-clamp-3 text-sm wrap-anywhere text-muted-foreground">{tutor.bio}</p>
                </div>
                <dl className="mt-auto grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
                  <dt className="text-muted-foreground">{t('pages.adminTutors.fields.subject')}</dt>
                  <dd className="text-right font-medium">{subject}</dd>
                  <dt className="text-muted-foreground">{t('pages.adminTutors.fields.price')}</dt>
                  <dd className="text-right font-medium tabular-nums">
                    {formatMoney(tutor.pricePerHourTiyin)} {t('common.perHour')}
                  </dd>
                  <dt className="text-muted-foreground">{t('pages.adminTutors.fields.registeredAt')}</dt>
                  <dd className="text-right tabular-nums">{formatShortDateTime(tutor.createdAt)}</dd>
                </dl>
                <ApproveTutor
                  tutor={tutor}
                  subjectName={subject}
                  onApproved={onApproved}
                  size="lg"
                  className="w-full"
                />
              </Card>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
