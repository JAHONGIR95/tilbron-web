import { GuestHeader } from './GuestHeader'
import { StudentHeader } from './StudentHeader'

export type HeaderVariant = 'guest' | 'student'

export function Header({ variant }: { variant: HeaderVariant }) {
  return variant === 'student' ? <StudentHeader /> : <GuestHeader />
}
