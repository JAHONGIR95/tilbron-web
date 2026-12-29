import { useId, useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'

import { useGetSubjectsQuery } from '@/entities/subject'
import { ROUTES } from '@/shared/config'
import { Button } from '@/shared/ui/button'
import { Card } from '@/shared/ui/card'
import { Field, FieldDescription, FieldLabel } from '@/shared/ui/field'
import { Input } from '@/shared/ui/input'
import { Label } from '@/shared/ui/label'
import { RadioGroup, RadioGroupItem } from '@/shared/ui/radio-group'

import {
  PASSWORD_MIN,
  registerSchema,
  ROLES,
  type RegisterFormOutput,
  type RegisterFormValues,
  type RegisterRole,
} from '../lib/schemas'
import { toRegisterRequest, type RegisterRequest } from '../lib/to-request'
import { describedBy, focusFirstError } from '../lib/form-a11y'
import { AuthFieldError, ServerErrorAlert, SubmitButton } from './field-parts'
import { PasswordInput, PhoneInput } from './inputs'
import { TutorApplicationSuccess } from './TutorApplicationSuccess'
import { TutorFields } from './TutorFields'

export type RegisterFormProps = {
  /** Gets the POST /auth/register body; `tutor` is present only for role = tutor. */
  onSubmit: (values: RegisterRequest) => void
  isSubmitting: boolean
  /** Message from the server, e.g. "Bu telefon raqam roʻyxatdan oʻtgan". */
  serverError?: string
  /**
   * The request succeeded. For a tutor the card turns into "Arizangiz qabul qilindi".
   * For a student it changes nothing: the caller navigates on.
   */
  isSuccess?: boolean
  /** Role chosen when the form opens, e.g. from /register?role=tutor. */
  defaultRole?: RegisterRole
}

const TUTOR_FIELDS = ['subjectId', 'price', 'bio'] as const
const FIELD_ORDER = ['fullName', 'phone', 'password', ...TUTOR_FIELDS] as const

/** Register card from Register.dc (student and tutor). Presentational: the caller talks to the API. */
export function RegisterForm({
  onSubmit,
  isSubmitting,
  serverError,
  isSuccess = false,
  defaultRole = 'student',
}: RegisterFormProps) {
  const { t } = useTranslation()
  const id = useId()
  const ids = {
    title: `${id}-title`,
    role: `${id}-role`,
    roleHint: `${id}-role-hint`,
    fullName: `${id}-full-name`,
    fullNameError: `${id}-full-name-error`,
    phone: `${id}-phone`,
    phoneError: `${id}-phone-error`,
    password: `${id}-password`,
    passwordError: `${id}-password-error`,
    passwordHelp: `${id}-password-help`,
  }

  const [submitted, setSubmitted] = useState<RegisterRequest | null>(null)
  // Shared with TutorFields through the RTK Query cache: the success card needs the subject name.
  const subjects = useGetSubjectsQuery()

  const {
    control,
    register,
    handleSubmit,
    clearErrors,
    setFocus,
    formState: { errors },
  } = useForm<RegisterFormValues, unknown, RegisterFormOutput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { role: defaultRole, fullName: '', phone: '', password: '', subjectId: '', price: '', bio: '' },
    shouldFocusError: false,
  })
  const role = useWatch({ control, name: 'role' })

  const submit = handleSubmit(
    (values) => {
      if (isSubmitting) return
      const request = toRegisterRequest(values)
      setSubmitted(request)
      onSubmit(request)
    },
    (invalid) => focusFirstError(FIELD_ORDER, invalid, setFocus),
  )

  if (isSuccess && submitted?.role === 'tutor') {
    const subjectName =
      subjects.data?.find((subject) => subject.id === submitted.tutor.subjectId)?.name ?? t('tutor.unknownSubject')
    return (
      <TutorApplicationSuccess
        fullName={submitted.fullName}
        subjectName={subjectName}
        pricePerHourTiyin={submitted.tutor.pricePerHourTiyin}
      />
    )
  }

  return (
    <Card className="w-full max-w-[480px] gap-6 p-5 sm:p-8">
      <div className="flex flex-col gap-1.5">
        <h1 id={ids.title} className="text-2xl font-bold tracking-tight">
          {t('auth.register.title')}
        </h1>
        <p className="text-sm text-muted-foreground">{t('auth.register.description')}</p>
      </div>

      <form noValidate aria-labelledby={ids.title} onSubmit={submit} className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <span id={ids.role} className="text-sm font-medium">
            {t('auth.register.roleLabel')}
          </span>
          <Controller
            name="role"
            control={control}
            render={({ field }) => (
              <RadioGroup
                name={field.name}
                value={field.value}
                onValueChange={(value) => {
                  field.onChange(value as RegisterRole)
                  // Tutor-only errors must not come back when the user returns to "Ustoz".
                  clearErrors([...TUTOR_FIELDS])
                }}
                aria-labelledby={ids.role}
                aria-describedby={ids.roleHint}
                className="grid grid-cols-2 gap-1 rounded-md bg-muted p-1"
              >
                {ROLES.map((value) => (
                  // Segmented control from the design, with real radio semantics.
                  <Label
                    key={value}
                    className="h-9 cursor-pointer justify-center rounded-sm text-muted-foreground transition-colors hover:text-foreground has-focus-visible:ring-2 has-focus-visible:ring-ring has-focus-visible:ring-offset-2 has-focus-visible:ring-offset-muted has-data-[state=checked]:bg-card has-data-[state=checked]:text-foreground has-data-[state=checked]:shadow-sm"
                  >
                    <RadioGroupItem value={value} className="sr-only" />
                    {t(`auth.register.roles.${value}`)}
                  </Label>
                ))}
              </RadioGroup>
            )}
          />
          <p id={ids.roleHint} className="text-sm text-muted-foreground">
            {t(`auth.register.roleHint.${role}`)}
          </p>
        </div>

        <Field data-invalid={!!errors.fullName || undefined}>
          <FieldLabel htmlFor={ids.fullName}>{t('auth.fields.fullName')}</FieldLabel>
          <Input
            id={ids.fullName}
            autoComplete="name"
            placeholder={t('auth.fields.fullNamePlaceholder')}
            aria-invalid={!!errors.fullName || undefined}
            aria-describedby={describedBy(!!errors.fullName && ids.fullNameError)}
            {...register('fullName')}
          />
          <AuthFieldError id={ids.fullNameError} message={errors.fullName?.message} field="fullName" />
        </Field>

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
            autoComplete="new-password"
            aria-invalid={!!errors.password || undefined}
            aria-describedby={errors.password ? ids.passwordError : ids.passwordHelp}
            {...register('password')}
          />
          {errors.password ? (
            <AuthFieldError id={ids.passwordError} message={errors.password.message} field="password" />
          ) : (
            <FieldDescription id={ids.passwordHelp}>
              {t('auth.fields.passwordHelp', { min: PASSWORD_MIN })}
            </FieldDescription>
          )}
        </Field>

        {role === 'tutor' && <TutorFields control={control} register={register} errors={errors} />}

        {serverError && <ServerErrorAlert message={serverError} />}

        <SubmitButton isSubmitting={isSubmitting}>{t('auth.register.submit')}</SubmitButton>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        {t('auth.register.haveAccount')}{' '}
        <Button asChild variant="link" className="font-medium">
          <Link to={ROUTES.login}>{t('auth.register.loginLink')}</Link>
        </Button>
      </p>
    </Card>
  )
}
