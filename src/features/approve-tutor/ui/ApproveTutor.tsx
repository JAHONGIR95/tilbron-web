import { type ReactNode, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { type Tutor, useApproveTutorMutation } from '@/entities/tutor'
import { formatMoney, isConflictError } from '@/shared/lib'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/shared/ui/alert-dialog'
import { Button } from '@/shared/ui/button'
import { PendingLabel } from '@/shared/ui/pending-label'
import { dismissError, notifyError, notifySuccess } from '@/shared/ui/toast'

type ApproveTutorProps = {
  tutor: Tutor
  subjectName: string
  /** Approved, now or by another admin before (409): the row is about to leave the list, the page takes the focus. */
  onApproved?: () => void
  size?: 'sm' | 'lg'
  className?: string
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0 wrap-anywhere whitespace-pre-line first-of-type:font-medium">{children}</dd>
    </>
  )
}

/** "Tasdiqlash" on an application, with a confirm dialog that shows the whole bio. */
export function ApproveTutor({ tutor, subjectName, onApproved, size = 'sm', className }: ApproveTutorProps) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const [approveTutor, { isLoading, isSuccess, error: approveError }] = useApproveTutorMutation()

  const { id, fullName, pricePerHourTiyin, bio } = tutor
  const errorKey = `tutor-${id}`

  const submit = async () => {
    dismissError(errorKey)
    setOpen(true)
    const { error } = await approveTutor(id)
    setOpen(false)

    if (!error) {
      notifySuccess(t('tutor.approve.success'), {
        description: t('tutor.approve.successDescription', { name: fullName }),
      })
    } else if (isConflictError(error)) {
      notifyError(t('tutor.approve.conflict'), {
        key: errorKey,
        description: t('tutor.approve.conflictDescription'),
      })
    } else {
      notifyError(t('tutor.approve.error'), {
        key: errorKey,
        description: t('states.errorDescription'),
        onRetry: () => void submit(),
      })
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={(next) => !isLoading && setOpen(next)}>
      <AlertDialogTrigger asChild>
        <Button
          type="button"
          size={size}
          className={className}
          // Approved already; the refreshed list removes this row in a moment.
          disabled={isLoading || isSuccess}
          aria-label={t('tutor.approve.submitFor', { name: fullName })}
        >
          {t('tutor.approve.submit')}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent
        closeDisabled={isLoading}
        // A long bio must not push the buttons off a small screen.
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto"
        onCloseAutoFocus={(event) => {
          if (!(isSuccess || isConflictError(approveError)) || !onApproved) return
          event.preventDefault()
          onApproved()
        }}
      >
        <AlertDialogHeader>
          <AlertDialogTitle>{t('tutor.approve.title')}</AlertDialogTitle>
          <AlertDialogDescription>{t('tutor.approve.description')}</AlertDialogDescription>
        </AlertDialogHeader>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 rounded-md bg-muted px-4 py-3 text-sm">
          <Row label={t('tutor.approve.name')}>{fullName}</Row>
          <Row label={t('tutor.approve.subject')}>{subjectName}</Row>
          <Row label={t('tutor.approve.price')}>
            <span className="tabular-nums">
              {formatMoney(pricePerHourTiyin)} {t('common.perHour')}
            </span>
          </Row>
          <Row label={t('tutor.approve.bio')}>{bio}</Row>
        </dl>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isLoading}>{t('common.back')}</AlertDialogCancel>
          <AlertDialogAction
            disabled={isLoading}
            aria-busy={isLoading || undefined}
            onClick={(event) => {
              // Stay open until the server answers.
              event.preventDefault()
              void submit()
            }}
          >
            <PendingLabel pending={isLoading}>{t('tutor.approve.submit')}</PendingLabel>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
