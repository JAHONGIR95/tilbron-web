import { LoginForm, type LoginRequest } from '@/features/auth'

export function LoginPage() {
  // TODO(F4): connect to the session: call the login mutation from features/auth/api
  // with `values`, then pass its isLoading as isSubmitting and the error message
  // ("Telefon yoki parol notoʻgʻri" on 401) as serverError. On success, navigate on.
  const handleSubmit = (values: LoginRequest) => {
    void values
  }

  return (
    <div className="flex justify-center pt-2 md:pt-14">
      <LoginForm onSubmit={handleSubmit} isSubmitting={false} />
    </div>
  )
}
