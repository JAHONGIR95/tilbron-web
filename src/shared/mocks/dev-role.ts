// Dev-only stand-in for the session: which header RootLayout shows
// and as whom the mocked /bookings/me, /tutors/me and admin endpoints answer.
// TODO(F4): replace with the session, then delete this file.
// It must not import MSW: RootLayout imports it statically.

export const DEV_ROLES = ['guest', 'student', 'tutor', 'admin'] as const
export type DevRole = (typeof DEV_ROLES)[number]

const STORAGE_KEY = 'tilbron:dev-role'

export function isDevRole(value: unknown): value is DevRole {
  return (DEV_ROLES as readonly unknown[]).includes(value)
}

/** The chosen role; guest by default and when storage is blocked. */
export function getDevRole(): DevRole {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return isDevRole(stored) ? stored : 'guest'
  } catch {
    return 'guest'
  }
}

/** Applied on the next page load. */
export function setDevRole(role: DevRole) {
  if (!isDevRole(role)) throw new Error(`Unknown role ${String(role)}. Roles: ${DEV_ROLES.join(', ')}`)
  try {
    if (role === 'guest') localStorage.removeItem(STORAGE_KEY)
    else localStorage.setItem(STORAGE_KEY, role)
  } catch {
    // Storage blocked (private mode): the switch just does nothing.
  }
}
