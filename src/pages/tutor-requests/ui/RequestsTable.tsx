import { useTranslation } from 'react-i18next'

import { StatusBadge } from '@/entities/booking'
import { CancelBooking } from '@/features/cancel-booking'
import { ConfirmBooking } from '@/features/confirm-booking'
import { cn, formatDateTime, formatShortDateTime } from '@/shared/lib'
import { Card } from '@/shared/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table'
import { UserAvatar } from '@/shared/ui/user-avatar'

import type { RequestsViewProps } from './types'

/** Desktop view. "Yuborilgan" matters only while the request waits for an answer. */
export function RequestsTable({ tab, items, onFocusLost }: RequestsViewProps) {
  const { t } = useTranslation()
  const isPending = tab === 'pending'

  return (
    <Card className="gap-0 overflow-hidden py-0 sm:gap-0 sm:py-0">
      <Table aria-label={t(`pages.tutorRequests.${tab}.listLabel`)} className="table-fixed">
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead scope="col" className={cn(isPending ? 'w-[26%]' : 'w-[34%]')}>
              {t('booking.fields.student')}
            </TableHead>
            <TableHead scope="col" className={cn(isPending ? 'w-[24%]' : 'w-[30%]')}>
              {t('booking.fields.lessonTime')}
            </TableHead>
            {isPending && (
              <TableHead scope="col" className="w-[15%]">
                {t('booking.fields.sentAt')}
              </TableHead>
            )}
            <TableHead scope="col" className={cn(isPending ? 'w-[12%]' : 'w-[18%]')}>
              {t('booking.fields.status')}
            </TableHead>
            <TableHead scope="col" className={cn('text-right', isPending ? 'w-[23%]' : 'w-[18%]')}>
              {t('booking.fields.actions')}
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((booking) => (
            <TableRow key={booking.id}>
              <TableHead
                scope="row"
                className="h-auto bg-transparent py-3 font-medium whitespace-normal text-foreground"
              >
                <div className="flex items-center gap-3">
                  <UserAvatar fullName={booking.student.fullName} className="size-8" fallbackClassName="text-xs" />
                  <span className="min-w-0 wrap-anywhere">{booking.student.fullName}</span>
                </div>
              </TableHead>
              <TableCell className="whitespace-normal tabular-nums">{formatDateTime(booking.startsAt)}</TableCell>
              {isPending && (
                <TableCell className="whitespace-normal text-muted-foreground tabular-nums">
                  {formatShortDateTime(booking.createdAt)}
                </TableCell>
              )}
              <TableCell>
                <StatusBadge status={booking.status} />
              </TableCell>
              <TableCell>
                <div className="flex justify-end gap-2">
                  <CancelBooking viewer="tutor" booking={booking} onCancelled={onFocusLost} />
                  <ConfirmBooking booking={booking} onFocusLost={onFocusLost} />
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  )
}
