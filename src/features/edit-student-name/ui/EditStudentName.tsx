import { useEffect, useId } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'

import { type Student, useUpdateMeMutation } from '@/entities/student'
import { formatPhone } from '@/shared/lib'
import { Button } from '@/shared/ui/button'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/shared/ui/field'
import { Input } from '@/shared/ui/input'
import { PendingLabel } from '@/shared/ui/pending-label'
import { dismissError, notifyError, notifySuccess } from '@/shared/ui/toast'

import {
  editNameSchema,
  type EditNameValues,
  type NameErrorKey,
  STUDENT_NAME_MAX,
  STUDENT_NAME_MIN,
} from '../model/schema'

const ERROR_KEY = 'edit-student-name'

/** Student profile form: the name can be changed, the phone is only shown. */
export function EditStudentName({ student }: { student: Student }) {
  const { t } = useTranslation()
  const id = useId()
  const ids = {
    name: `${id}-name`,
    nameError: `${id}-name-error`,
    phone: `${id}-phone`,
    phoneHelp: `${id}-phone-help`,
  }
  const [updateMe, { isLoading }] = useUpdateMeMutation()
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EditNameValues>({
    resolver: zodResolver(editNameSchema),
    values: { fullName: student.fullName },
  })
  const nameError = errors.fullName?.message

  // The error toast offers a retry of this form, so it leaves with the page.
  useEffect(() => () => dismissError(ERROR_KEY), [])

  const save = async (values: EditNameValues) => {
    if (isLoading) return
    dismissError(ERROR_KEY)
    const { data, error } = await updateMe(values)
    if (error) {
      notifyError(t('student.saveError'), {
        key: ERROR_KEY,
        description: t('states.errorDescription'),
        onRetry: () => void submit(),
      })
    } else {
      // Show the stored (trimmed) name.
      reset({ fullName: data.fullName })
      notifySuccess(t('student.saved'), { description: t('student.savedDescription') })
    }
  }
  // Retry goes through the form again, so it sends what the field holds now.
  const submit = handleSubmit(save)

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-5">
      <Field data-invalid={!!nameError || undefined}>
        <FieldLabel htmlFor={ids.name}>{t('student.fields.fullName')}</FieldLabel>
        <Input
          id={ids.name}
          autoComplete="name"
          placeholder={t('student.fields.fullNamePlaceholder')}
          aria-invalid={!!nameError || undefined}
          aria-describedby={nameError ? ids.nameError : undefined}
          {...register('fullName')}
        />
        {nameError && (
          <FieldError id={ids.nameError}>
            {t(nameError as NameErrorKey, { min: STUDENT_NAME_MIN, max: STUDENT_NAME_MAX })}
          </FieldError>
        )}
      </Field>
      <Field>
        <FieldLabel htmlFor={ids.phone}>{t('student.fields.phone')}</FieldLabel>
        <Input
          id={ids.phone}
          type="tel"
          value={formatPhone(student.phone)}
          disabled
          className="bg-muted tabular-nums"
          aria-describedby={ids.phoneHelp}
        />
        <FieldDescription id={ids.phoneHelp}>{t('student.fields.phoneHelp')}</FieldDescription>
      </Field>
      <Button
        type="submit"
        size="lg"
        className="w-full sm:h-10 sm:w-auto sm:self-start sm:px-4 sm:text-sm"
        disabled={isLoading}
        aria-busy={isLoading || undefined}
      >
        <PendingLabel pending={isLoading}>{t('student.save')}</PendingLabel>
      </Button>
    </form>
  )
}
