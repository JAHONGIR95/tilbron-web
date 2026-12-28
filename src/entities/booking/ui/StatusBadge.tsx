import { useTranslation } from 'react-i18next'

import { cn } from '@/shared/lib'
import { Badge } from '@/shared/ui/badge'

import type { BookingStatus } from '../model/types'

const statusClassName: Record<BookingStatus, string> = {
  pending: 'bg-status-pending text-status-pending-foreground',
  confirmed: 'bg-status-confirmed text-status-confirmed-foreground',
  completed: 'bg-status-completed text-status-completed-foreground',
  cancelled: 'bg-status-cancelled text-status-cancelled-foreground',
}

type StatusBadgeProps = {
  status: BookingStatus
  className?: string
}

/** Booking status: always color, dot and text together (never color alone). */
export function StatusBadge({ status, className }: StatusBadgeProps) {
  const { t } = useTranslation()

  return (
    <Badge data-status={status} className={cn(statusClassName[status], className)}>
      <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-current" />
      {t(`booking.status.${status}`)}
    </Badge>
  )
}
