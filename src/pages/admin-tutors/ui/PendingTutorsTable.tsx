import { useTranslation } from 'react-i18next'

import { ApproveTutor } from '@/features/approve-tutor'
import { formatMoney, formatShortDateTime } from '@/shared/lib'
import { Card } from '@/shared/ui/card'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/ui/table'

import type { TutorsViewProps } from './types'

/** Desktop view. */
export function PendingTutorsTable({ items, total, subjectName, onApproved }: TutorsViewProps) {
  const { t } = useTranslation()

  return (
    <Card className="gap-0 overflow-hidden py-0 sm:gap-0 sm:py-0">
      <Table aria-label={t('pages.adminTutors.listLabel')} className="table-fixed">
        <TableCaption className="mt-0 border-t border-border px-4 py-3 text-left">
          {t('pages.adminTutors.total', { total })}
        </TableCaption>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead scope="col" className="w-[38%]">{t('pages.adminTutors.fields.tutor')}</TableHead>
            <TableHead scope="col" className="w-[16%]">{t('pages.adminTutors.fields.subject')}</TableHead>
            <TableHead scope="col" className="w-[15%] text-right">
              {t('pages.adminTutors.fields.pricePerHour')}
            </TableHead>
            <TableHead scope="col" className="w-[17%]">{t('pages.adminTutors.fields.registeredAt')}</TableHead>
            <TableHead scope="col" className="w-[14%] text-right">
              <span className="sr-only">{t('pages.adminTutors.fields.action')}</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((tutor) => {
            const subject = subjectName(tutor.subjectId)
            return (
              <TableRow key={tutor.id}>
                <TableHead scope="row" className="h-auto bg-transparent py-3 font-normal whitespace-normal">
                  <div className="flex flex-col gap-0.5">
                    <span className="font-medium wrap-anywhere text-foreground">{tutor.fullName}</span>
                    <span className="line-clamp-2 wrap-anywhere">{tutor.bio}</span>
                  </div>
                </TableHead>
                <TableCell className="whitespace-normal">{subject}</TableCell>
                <TableCell className="text-right tabular-nums">{formatMoney(tutor.pricePerHourTiyin)}</TableCell>
                <TableCell className="text-muted-foreground tabular-nums">
                  {formatShortDateTime(tutor.createdAt)}
                </TableCell>
                <TableCell className="text-right">
                  <ApproveTutor tutor={tutor} subjectName={subject} onApproved={onApproved} />
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </Card>
  )
}
