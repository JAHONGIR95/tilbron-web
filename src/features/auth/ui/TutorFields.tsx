import { useId } from 'react'
import { Controller, useWatch, type Control, type FieldErrors, type UseFormRegister } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Info, RefreshCw } from 'lucide-react'

import { useGetSubjectsQuery } from '@/entities/subject'
import { BIO_MAX, BIO_MIN } from '@/entities/tutor'
import { describedBy } from '@/shared/lib'
import { Alert, AlertDescription } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Field, FieldDescription, FieldLabel } from '@/shared/ui/field'
import { PriceInput } from '@/shared/ui/price-input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'
import { Separator } from '@/shared/ui/separator'
import { Skeleton } from '@/shared/ui/skeleton'
import { Textarea } from '@/shared/ui/textarea'

import type { RegisterFormOutput, RegisterFormValues } from '../lib/schemas'
import { AuthFieldError } from './field-parts'

type TutorFieldsProps = {
  control: Control<RegisterFormValues, unknown, RegisterFormOutput>
  register: UseFormRegister<RegisterFormValues>
  errors: FieldErrors<RegisterFormValues>
}

/** Subject, hourly price and bio: shown only when the role is "Ustoz". */
export function TutorFields({ control, register, errors }: TutorFieldsProps) {
  const { t } = useTranslation()
  const id = useId()
  const ids = {
    heading: `${id}-heading`,
    subject: `${id}-subject`,
    subjectLabel: `${id}-subject-label`,
    subjectError: `${id}-subject-error`,
    price: `${id}-price`,
    priceError: `${id}-price-error`,
    priceHelp: `${id}-price-help`,
    bio: `${id}-bio`,
    bioError: `${id}-bio-error`,
    bioHelp: `${id}-bio-help`,
    bioCounter: `${id}-bio-counter`,
  }

  const subjects = useGetSubjectsQuery()
  const bio = useWatch({ control, name: 'bio' })

  return (
    <section aria-labelledby={ids.heading} className="flex flex-col gap-5">
      <Separator className="my-1" />
      <h2 id={ids.heading} className="text-base font-semibold">
        {t('auth.register.tutorSection')}
      </h2>

      <Field data-invalid={!!errors.subjectId || undefined}>
        <FieldLabel id={ids.subjectLabel} htmlFor={ids.subject}>
          {t('auth.fields.subject')}
        </FieldLabel>
        {/*
          The Controller stays mounted in every state and always hands RHF a focus
          target, so focus-on-error lands here (or on "Qayta urinish") and does not
          stop at a field that is not on screen.
        */}
        <Controller
          name="subjectId"
          control={control}
          render={({ field, fieldState }) => {
            const describedById = describedBy(fieldState.invalid && ids.subjectError)

            if (subjects.isLoading) {
              return (
                <div
                  ref={field.ref}
                  tabIndex={-1}
                  role="status"
                  aria-labelledby={ids.subjectLabel}
                  aria-describedby={describedById}
                  className="rounded-md outline-none"
                >
                  <span className="sr-only">{t('auth.fields.subjectsLoading')}</span>
                  <Skeleton aria-hidden className="h-10 w-full rounded-md" />
                </div>
              )
            }

            if (subjects.isError) {
              return (
                <div
                  role="alert"
                  className="flex items-center justify-between gap-3 rounded-md border border-destructive bg-card px-3 py-2"
                >
                  <p className="text-sm text-destructive">{t('auth.fields.subjectsError')}</p>
                  <Button
                    ref={field.ref}
                    type="button"
                    variant="outline"
                    size="sm"
                    aria-describedby={describedById}
                    onClick={() => void subjects.refetch()}
                  >
                    <RefreshCw aria-hidden />
                    {t('common.retry')}
                  </Button>
                </div>
              )
            }

            if (subjects.data?.length === 0) {
              return (
                <p
                  ref={field.ref}
                  tabIndex={-1}
                  aria-describedby={describedById}
                  className="text-sm text-muted-foreground outline-none"
                >
                  {t('auth.fields.subjectsEmpty')}
                </p>
              )
            }

            return (
              <Select name={field.name} value={field.value} onValueChange={field.onChange}>
                <SelectTrigger
                  id={ids.subject}
                  ref={field.ref}
                  onBlur={field.onBlur}
                  aria-invalid={fieldState.invalid || undefined}
                  aria-describedby={describedById}
                >
                  <SelectValue placeholder={t('auth.fields.subjectPlaceholder')} />
                </SelectTrigger>
                <SelectContent>
                  {subjects.data?.map((subject) => (
                    <SelectItem key={subject.id} value={String(subject.id)}>
                      {subject.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )
          }}
        />
        <AuthFieldError id={ids.subjectError} message={errors.subjectId?.message} />
      </Field>

      <Field data-invalid={!!errors.price || undefined}>
        <FieldLabel htmlFor={ids.price}>{t('auth.fields.price')}</FieldLabel>
        <Controller
          name="price"
          control={control}
          render={({ field, fieldState }) => (
            <PriceInput
              id={ids.price}
              ref={field.ref}
              name={field.name}
              value={field.value}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
              aria-invalid={fieldState.invalid || undefined}
              aria-describedby={fieldState.invalid ? ids.priceError : ids.priceHelp}
            />
          )}
        />
        {errors.price ? (
          <AuthFieldError id={ids.priceError} message={errors.price.message} field="price" />
        ) : (
          <FieldDescription id={ids.priceHelp}>{t('auth.fields.priceHelp')}</FieldDescription>
        )}
      </Field>

      <Field data-invalid={!!errors.bio || undefined}>
        <FieldLabel htmlFor={ids.bio}>{t('auth.fields.bio')}</FieldLabel>
        <Textarea
          id={ids.bio}
          rows={4}
          maxLength={BIO_MAX}
          placeholder={t('auth.fields.bioPlaceholder')}
          aria-invalid={!!errors.bio || undefined}
          aria-describedby={describedBy(errors.bio ? ids.bioError : ids.bioHelp, ids.bioCounter)}
          {...register('bio')}
        />
        <div className="flex items-start justify-between gap-3">
          {errors.bio ? (
            <AuthFieldError id={ids.bioError} message={errors.bio.message} field="bio" />
          ) : (
            <FieldDescription id={ids.bioHelp}>{t('auth.fields.bioHelp', { min: BIO_MIN })}</FieldDescription>
          )}
          <span id={ids.bioCounter} className="shrink-0 text-xs font-medium text-muted-foreground tabular-nums">
            {t('auth.fields.bioCounter', { length: bio.length, max: BIO_MAX })}
          </span>
        </div>
      </Field>

      <Alert role="note">
        <Info aria-hidden />
        <AlertDescription>{t('auth.register.tutorNote')}</AlertDescription>
      </Alert>
    </section>
  )
}
