import { useEffect, useId } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'

import { BIO_MAX, BIO_MIN, type Tutor, useUpdateMyTutorProfileMutation } from '@/entities/tutor'
import { describedBy, focusFirstError, somToTiyin } from '@/shared/lib'
import { Button } from '@/shared/ui/button'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/shared/ui/field'
import { PendingLabel } from '@/shared/ui/pending-label'
import { PriceInput } from '@/shared/ui/price-input'
import { Textarea } from '@/shared/ui/textarea'
import { dismissError, notifyError, notifySuccess } from '@/shared/ui/toast'

import {
  type EditTutorProfileOutput,
  editTutorProfileSchema,
  type EditTutorProfileValues,
  errorParams,
  type ProfileErrorKey,
  toDraft,
  toFormValues,
  type TutorProfileDraft,
} from '../model/schema'

const ERROR_KEY = 'edit-tutor-profile'
const FIELD_ORDER = ['price', 'bio'] as const

type EditTutorProfileProps = {
  tutor: Tutor
  /** Called with what is typed now. Must be stable (a state setter or useCallback). */
  onDraftChange?: (draft: TutorProfileDraft) => void
}

/** Tutor profile form: hourly price in soʻm and bio. */
export function EditTutorProfile({ tutor, onDraftChange }: EditTutorProfileProps) {
  const { t } = useTranslation()
  const id = useId()
  const ids = {
    price: `${id}-price`,
    priceError: `${id}-price-error`,
    priceHelp: `${id}-price-help`,
    bio: `${id}-bio`,
    bioError: `${id}-bio-error`,
    bioHelp: `${id}-bio-help`,
    bioCounter: `${id}-bio-counter`,
  }
  const [updateProfile, { isLoading }] = useUpdateMyTutorProfileMutation()
  const {
    control,
    getValues,
    register,
    handleSubmit,
    reset,
    setFocus,
    formState: { errors },
  } = useForm<EditTutorProfileValues, unknown, EditTutorProfileOutput>({
    resolver: zodResolver(editTutorProfileSchema),
    // Not `values`: the profile is read again after every save, also a failed one,
    // and that must not touch what the user has typed.
    defaultValues: toFormValues(tutor),
    shouldFocusError: false,
  })
  const price = useWatch({ control, name: 'price' })
  const bio = useWatch({ control, name: 'bio' })

  useEffect(() => {
    onDraftChange?.(toDraft({ price, bio }))
  }, [price, bio, onDraftChange])

  // The error toast offers a retry of this form, so it leaves with the page.
  useEffect(() => () => dismissError(ERROR_KEY), [])

  const save = async (values: EditTutorProfileOutput) => {
    if (isLoading) return
    dismissError(ERROR_KEY)
    const sent = getValues()
    const { data, error } = await updateProfile({
      id: tutor.id,
      pricePerHourTiyin: somToTiyin(values.price),
      bio: values.bio,
    })
    if (error) {
      notifyError(t('tutor.saveError'), {
        key: ERROR_KEY,
        description: t('states.errorDescription'),
        onRetry: () => void submit(),
      })
    } else {
      // Show the stored (trimmed) values, unless the user has typed on meanwhile.
      const now = getValues()
      if (now.price === sent.price && now.bio === sent.bio) reset(toFormValues(data))
      notifySuccess(t('tutor.saved'), { description: t('tutor.savedDescription') })
    }
  }
  // Retry goes through the form again, so it sends what the fields hold now.
  const submit = handleSubmit(save, (invalid) => focusFirstError(FIELD_ORDER, invalid, setFocus))

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-5">
      <Field data-invalid={!!errors.price || undefined}>
        <FieldLabel htmlFor={ids.price}>{t('tutor.fields.price')}</FieldLabel>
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
              unit={t('tutor.fields.priceUnit')}
              placeholder={t('tutor.fields.pricePlaceholder')}
              aria-invalid={fieldState.invalid || undefined}
              aria-describedby={fieldState.invalid ? ids.priceError : ids.priceHelp}
            />
          )}
        />
        {errors.price?.message ? (
          <FieldError id={ids.priceError}>
            {t(errors.price.message as ProfileErrorKey, errorParams('price'))}
          </FieldError>
        ) : (
          <FieldDescription id={ids.priceHelp}>{t('tutor.fields.priceHelp')}</FieldDescription>
        )}
      </Field>

      <Field data-invalid={!!errors.bio || undefined}>
        <FieldLabel htmlFor={ids.bio}>{t('tutor.fields.bio')}</FieldLabel>
        <Textarea
          id={ids.bio}
          rows={5}
          maxLength={BIO_MAX}
          placeholder={t('tutor.fields.bioPlaceholder')}
          aria-invalid={!!errors.bio || undefined}
          aria-describedby={describedBy(errors.bio ? ids.bioError : ids.bioHelp, ids.bioCounter)}
          {...register('bio')}
        />
        <div className="flex items-start justify-between gap-3">
          {errors.bio?.message ? (
            <FieldError id={ids.bioError}>{t(errors.bio.message as ProfileErrorKey, errorParams('bio'))}</FieldError>
          ) : (
            <FieldDescription id={ids.bioHelp}>{t('tutor.fields.bioHelp', { min: BIO_MIN })}</FieldDescription>
          )}
          <span id={ids.bioCounter} className="shrink-0 text-xs font-medium text-muted-foreground tabular-nums">
            {t('tutor.fields.bioCounter', { length: bio.length, max: BIO_MAX })}
          </span>
        </div>
      </Field>

      <Button
        type="submit"
        size="lg"
        className="w-full sm:h-10 sm:w-auto sm:self-start sm:px-4 sm:text-sm"
        disabled={isLoading}
        aria-busy={isLoading || undefined}
      >
        <PendingLabel pending={isLoading}>{t('tutor.save')}</PendingLabel>
      </Button>
    </form>
  )
}
