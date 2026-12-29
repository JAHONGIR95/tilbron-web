import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { CircleAlert } from 'lucide-react'

import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { FieldError } from '@/shared/ui/field'
import { Spinner } from '@/shared/ui/spinner'

import { errorParams, type AuthErrorKey } from '../lib/schemas'

type ErrorField = Parameters<typeof errorParams>[0]

/** Validation message under a field. `message` is an AUTH_ERRORS key from the schema. */
export function AuthFieldError({ id, message, field = 'other' }: { id: string; message?: string; field?: ErrorField }) {
  const { t } = useTranslation()
  if (!message) return null
  return <FieldError id={id}>{t(message as AuthErrorKey, errorParams(field))}</FieldError>
}

/** The error from the server (wrong password, phone taken…), shown above the submit button. */
export function ServerErrorAlert({ message }: { message: string }) {
  const { t } = useTranslation()
  return (
    <Alert variant="destructive">
      <CircleAlert aria-hidden />
      <AlertTitle>{message}</AlertTitle>
      <AlertDescription>{t('auth.serverErrorHint')}</AlertDescription>
    </Alert>
  )
}

/** Full-width primary submit; while submitting it is disabled and shows a spinner and "Kuting…". */
export function SubmitButton({ isSubmitting, children }: { isSubmitting: boolean; children: ReactNode }) {
  const { t } = useTranslation()
  return (
    <Button type="submit" size="lg" className="mt-1 w-full" disabled={isSubmitting} aria-busy={isSubmitting || undefined}>
      {isSubmitting ? (
        <>
          <Spinner />
          {t('common.wait')}
        </>
      ) : (
        children
      )}
    </Button>
  )
}
