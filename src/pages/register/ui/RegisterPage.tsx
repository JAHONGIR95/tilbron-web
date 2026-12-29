import { useSearchParams } from 'react-router'

import { RegisterForm, ROLES, type RegisterRequest, type RegisterRole } from '@/features/auth'

const isRole = (value: string | null): value is RegisterRole => ROLES.some((role) => role === value)

export function RegisterPage() {
  // "Ustoz boʻlish" on the home page links to /register?role=tutor.
  const [searchParams] = useSearchParams()
  const roleParam = searchParams.get('role')
  const defaultRole = isRole(roleParam) ? roleParam : undefined

  // TODO(F4): connect to the session: call the register mutation from features/auth/api
  // with `values`, then pass its isLoading as isSubmitting, the error message as
  // serverError and isSuccess. A tutor then sees "Arizangiz admin tomonidan koʻrib
  // chiqiladi"; for a student, log in / navigate on.
  const handleSubmit = (values: RegisterRequest) => {
    void values
  }

  return (
    <div className="flex justify-center pt-2 md:pt-6">
      {/* key: the role is a default value, so a new ?role= needs a fresh form. */}
      <RegisterForm
        key={defaultRole ?? 'student'}
        onSubmit={handleSubmit}
        isSubmitting={false}
        defaultRole={defaultRole}
      />
    </div>
  )
}
