import { cn } from '@/shared/lib/utils'
import { Badge } from '@/shared/ui/badge'

type CountBadgeProps = {
  count: number
  /** What a screen reader says instead of the bare number, e.g. "3 ta yangi". */
  label: string
  className?: string
}

/** Round counter next to a tab or menu label. */
export function CountBadge({ count, label, className }: CountBadgeProps) {
  return (
    <Badge className={cn('h-5 min-w-5 rounded-full px-1.5 font-semibold tabular-nums', className)}>
      <span aria-hidden>{count}</span>
      <span className="sr-only">{label}</span>
    </Badge>
  )
}
