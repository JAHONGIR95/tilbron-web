import { AdminHeader } from './AdminHeader'
import { GuestHeader } from './GuestHeader'
import { StudentHeader } from './StudentHeader'
import { TutorHeader } from './TutorHeader'

export type HeaderVariant = 'guest' | 'student' | 'tutor' | 'admin'

export function Header({ variant }: { variant: HeaderVariant }) {
  if (variant === 'student') return <StudentHeader />
  if (variant === 'tutor') return <TutorHeader />
  if (variant === 'admin') return <AdminHeader />
  return <GuestHeader />
}
