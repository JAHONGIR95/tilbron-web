import { getInitials } from '@/shared/lib/initials'
import { cn } from '@/shared/lib/utils'
import { Avatar, AvatarFallback } from '@/shared/ui/avatar'

type UserAvatarProps = {
  fullName: string
  className?: string
  fallbackClassName?: string
}

/** Initials in a warm circle (no photos yet). Decorative: the name is always shown next to it. */
export function UserAvatar({ fullName, className, fallbackClassName }: UserAvatarProps) {
  return (
    <Avatar aria-hidden className={cn('size-12', className)}>
      <AvatarFallback
        className={cn('bg-accent text-base font-semibold text-accent-foreground', fallbackClassName)}
      >
        {getInitials(fullName)}
      </AvatarFallback>
    </Avatar>
  )
}
