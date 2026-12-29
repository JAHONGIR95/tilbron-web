import { cn } from '@/shared/lib'
import { Avatar, AvatarFallback } from '@/shared/ui/avatar'

import { getInitials } from '../lib/initials'

type TutorAvatarProps = {
  fullName: string
  className?: string
  fallbackClassName?: string
}

/** Initials in a warm circle (no photos yet). Decorative: the name is always shown next to it. */
export function TutorAvatar({ fullName, className, fallbackClassName }: TutorAvatarProps) {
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
