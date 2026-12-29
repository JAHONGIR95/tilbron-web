import { useId } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'

import { ROUTES } from '@/shared/config'
import { Button } from '@/shared/ui/button'
import { Card } from '@/shared/ui/card'
import { Field, FieldLabel } from '@/shared/ui/field'

import { loginSchema, type LoginFormValues } from '../lib/schemas'
import { toLoginRequest, type LoginRequest } from '../lib/to-request'
import { describedBy, focusFirstError } from '../lib/form-a11y'
import { AuthFieldError, ServerErrorAlert, SubmitButton } from './field-parts'
import { PasswordInput, PhoneInput } from './inputs'

const FIELD_ORDER = ['phone', 'password'] as const

export type LoginFormProps = {
  /** Gets the POST /auth/login body: { phone: "+998901234567", password }. */
  onSubmit: (values: LoginRequest) => void
  isSubmitting: boolean
  /** Message from the server, e.g. "Telefon yoki parol notoʻgʻri". */
  serverError?: string
}

/** Login card from Login.dc. Presentational: the caller talks to the API. */
export function LoginForm({ onSubmit, isSubmitting, serverError }: LoginFormProps) {
  const { t } = useTranslation()
  const id = useId()
  const ids = {
    title: `${id}-title`,
    phone: `${id}-phone`,
    phoneError: `${id}-phone-error`,
    password: `${id}-password`,
    passwordError: `${id}-password-error`,
  }

  const {
    control,
    register,
    handleSubmit,
    setFocus,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { phone: '', password: '' },
    shouldFocusError: false,
  })

  const submit = handleSubmit(
    (values) => {
      if (isSubmitting) return
      onSubmit(toLoginRequest(values))
    },
    (invalid) => focusFirstError(FIELD_ORDER, invalid, setFocus),
  )

  return (
    <Card className="w-full max-w-[420px] gap-6 p-5 sm:p-8">
      <div className="flex flex-col gap-1.5">
        <h1 id={ids.title} className="text-2xl font-bold tracking-tight">
          {t('auth.login.title')}
        </h1>
        <p className="text-sm text-muted-foreground">{t('auth.login.description')}</p>
      </div>

      <form noValidate aria-labelledby={ids.title} onSubmit={submit} className="flex flex-col gap-5">
        <Field data-invalid={!!errors.phone || undefined}>
          <FieldLabel htmlFor={ids.phone}>{t('auth.fields.phone')}</FieldLabel>
          <Controller
            name="phone"
            control={control}
            render={({ field, fieldState }) => (
              <PhoneInput
                id={ids.phone}
                ref={field.ref}
                name={field.name}
                value={field.value}
                onValueChange={field.onChange}
                onBlur={field.onBlur}
                aria-invalid={fieldState.invalid || undefined}
                aria-describedby={describedBy(fieldState.invalid && ids.phoneError)}
              />
            )}
          />
          <AuthFieldError id={ids.phoneError} message={errors.phone?.message} />
        </Field>

        <Field data-invalid={!!errors.password || undefined}>
          <FieldLabel htmlFor={ids.password}>{t('auth.fields.password')}</FieldLabel>
          <PasswordInput
            id={ids.password}
            autoComplete="current-password"
            aria-invalid={!!errors.password || undefined}
            aria-describedby={describedBy(!!errors.password && ids.passwordError)}
            {...register('password')}
          />
          <AuthFieldError id={ids.passwordError} message={errors.password?.message} field="password" />
        </Field>

        {serverError && <ServerErrorAlert message={serverError} />}

        <SubmitButton isSubmitting={isSubmitting}>{t('auth.login.submit')}</SubmitButton>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        {t('auth.login.noAccount')}{' '}
        <Button asChild variant="link" className="font-medium">
          <Link to={ROUTES.register}>{t('auth.login.registerLink')}</Link>
        </Button>
      </p>
    </Card>
  )
}
