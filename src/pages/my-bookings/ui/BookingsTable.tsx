import { useTranslation } from 'react-i18next'

import { StatusBadge } from '@/entities/booking'
import { CancelBooking } from '@/features/cancel-booking'
import { formatDateTime, formatMoney } from '@/shared/lib'
import { Badge } from '@/shared/ui/badge'
import { Card } from '@/shared/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table'
import { UserAvatar } from '@/shared/ui/user-avatar'

import type { BookingsViewProps } from './types'

/** Desktop view: one table per section. */
export function BookingsTable({ items, titleId, subjectName, onCancelled }: BookingsViewProps) {
  const { t } = useTranslation()

  return (
    <Card className="gap-0 overflow-hidden py-0 sm:gap-0 sm:py-0">
      <Table aria-labelledby={titleId} className="table-fixed">
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead scope="col" className="w-[23%]">{t('booking.fields.tutor')}</TableHead>
            <TableHead scope="col" className="w-[15%]">{t('booking.fields.subject')}</TableHead>
            <TableHead scope="col" className="w-[21.5%]">{t('booking.fields.dateTime')}</TableHead>
            <TableHead scope="col" className="w-[15%]">{t('booking.fields.price')}</TableHead>
            <TableHead scope="col" className="w-[13.5%]">{t('booking.fields.status')}</TableHead>
            <TableHead scope="col" className="w-[12%] text-right">{t('booking.fields.action')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((booking) => {
            const subject = subjectName(booking.tutor.subjectId)
            return (
              <TableRow key={booking.id}>
                <TableHead
                  scope="row"
                  className="h-auto bg-transparent py-3 font-medium whitespace-normal text-foreground"
                >
                  <div className="flex items-center gap-3">
                    <UserAvatar fullName={booking.tutor.fullName} className="size-8" fallbackClassName="text-xs" />
                    <span className="min-w-0 wrap-anywhere">{booking.tutor.fullName}</span>
                  </div>
                </TableHead>
                <TableCell>
                  <Badge variant="secondary" className="max-w-full">
                    <span className="truncate">{subject}</span>
                  </Badge>
                </TableCell>
                <TableCell className="whitespace-normal tabular-nums">{formatDateTime(booking.startsAt)}</TableCell>
                <TableCell className="whitespace-normal tabular-nums">
                  {formatMoney(booking.tutor.pricePerHourTiyin)} {t('common.perHour')}
                </TableCell>
                <TableCell>
                  <StatusBadge status={booking.status} />
                </TableCell>
                <TableCell className="text-right">
                  <CancelBooking booking={booking} subjectName={subject} onCancelled={onCancelled} />
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </Card>
  )
}
