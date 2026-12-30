import { GuestHeader } from './GuestHeader'
import { StudentHeader } from './StudentHeader'
import { TutorHeader } from './TutorHeader'

export type HeaderVariant = 'guest' | 'student' | 'tutor'

export function Header({ variant }: { variant: HeaderVariant }) {
  if (variant === 'student') return <StudentHeader />
  if (variant === 'tutor') return <TutorHeader />
  return <GuestHeader />
}
