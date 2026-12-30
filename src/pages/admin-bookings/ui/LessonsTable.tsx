import { useTranslation } from 'react-i18next'

import { StatusBadge } from '@/entities/booking'
import { CompleteBooking } from '@/features/complete-booking'
import { formatDateTime, formatMoney } from '@/shared/lib'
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

import type { LessonsViewProps } from './types'

/** Desktop view. */
export function LessonsTable({ items, total, now, subjectName, onCompleted }: LessonsViewProps) {
  const { t } = useTranslation()

  return (
    <Card className="gap-0 overflow-hidden py-0 sm:gap-0 sm:py-0">
      <Table aria-label={t('pages.adminBookings.listLabel')} className="table-fixed">
        <TableCaption className="mt-0 border-t border-border px-4 py-3 text-left">
          {t('pages.adminBookings.total', { total })}
        </TableCaption>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead scope="col" className="w-[15%]">{t('booking.fields.student')}</TableHead>
            <TableHead scope="col" className="w-[14%]">{t('booking.fields.tutor')}</TableHead>
            <TableHead scope="col" className="w-[12%]">{t('booking.fields.subject')}</TableHead>
            <TableHead scope="col" className="w-[21%]">{t('booking.fields.lessonTime')}</TableHead>
            <TableHead scope="col" className="w-[12%]">{t('booking.fields.pricePerHour')}</TableHead>
            <TableHead scope="col" className="w-[12%]">{t('booking.fields.status')}</TableHead>
            <TableHead scope="col" className="w-[14%] text-right">
              <span className="sr-only">{t('booking.fields.action')}</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((booking) => {
            const subject = subjectName(booking.tutor.subjectId)
            return (
              <TableRow key={booking.id}>
                <TableHead
                  scope="row"
                  className="h-auto bg-transparent py-3 font-medium wrap-anywhere whitespace-normal text-foreground"
                >
                  {booking.student.fullName}
                </TableHead>
                <TableCell className="wrap-anywhere whitespace-normal">{booking.tutor.fullName}</TableCell>
                <TableCell className="whitespace-normal">{subject}</TableCell>
                <TableCell className="whitespace-normal text-muted-foreground tabular-nums">
                  {formatDateTime(booking.startsAt)}
                </TableCell>
                <TableCell className="tabular-nums">{formatMoney(booking.tutor.pricePerHourTiyin)}</TableCell>
                <TableCell>
                  <StatusBadge status={booking.status} />
                </TableCell>
                <TableCell className="text-right">
                  <CompleteBooking booking={booking} subjectName={subject} now={now} onCompleted={onCompleted} />
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </Card>
  )
}
