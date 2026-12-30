import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'

import {
  BookingDetails,
  bookingErrorKey,
  type BookingListItem,
  canCompleteBooking,
  hasLessonEnded,
  useCompleteBookingMutation,
} from '@/entities/booking'
import { cn, formatDateTime, isBadRequestError, isConflictError } from '@/shared/lib'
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

type CompleteBookingProps = {
  booking: BookingListItem
  subjectName: string
  /** Current time in ms (useNow): decides whether the lesson has ended. */
  now: number
  /** Completed or changed by somebody else (409): the row is about to leave the list, the page takes the focus. */
  onCompleted?: () => void
  /** "sm" sits at the end of a table row, "lg" fills the width of a card. */
  size?: 'sm' | 'lg'
  className?: string
}

/** "Yakunlash" with a confirm dialog. Disabled, with the reason under it, until the lesson has ended. */
export function CompleteBooking({
  booking,
  subjectName,
  now,
  onCompleted,
  size = 'sm',
  className,
}: CompleteBookingProps) {
  const { t } = useTranslation()
  const reasonId = useId()
  const [open, setOpen] = useState(false)
  const [completeBooking, { isLoading, isSuccess, error: completeError }] = useCompleteBookingMutation()

  const { id, student, tutor, startsAt } = booking
  const time = formatDateTime(startsAt)
  const errorKey = bookingErrorKey(id)
  const canComplete = canCompleteBooking(booking, now)

  const submit = async () => {
    dismissError(errorKey)
    setOpen(true)
    const { error } = await completeBooking(id)
    setOpen(false)

    if (!error) {
      notifySuccess(t('booking.complete.success'), {
        description: t('booking.complete.successDescription', { name: student.fullName }),
      })
    } else if (isConflictError(error)) {
      notifyError(t('booking.complete.conflict'), {
        key: errorKey,
        description: t('booking.complete.conflictDescription'),
      })
    } else if (isBadRequestError(error)) {
      // The clock of this device is ahead of the server; the same request would fail again.
      notifyError(t('booking.complete.notEnded'), {
        key: errorKey,
        description: t('booking.complete.notEndedDescription'),
      })
    } else {
      notifyError(t('booking.complete.error'), {
        key: errorKey,
        description: t('states.errorDescription'),
        onRetry: () => void submit(),
      })
    }
  }

  return (
    <div className={cn('flex flex-col gap-1.5', size === 'sm' ? 'items-end' : 'items-stretch text-center', className)}>
      <AlertDialog open={open} onOpenChange={(next) => !isLoading && setOpen(next)}>
        <AlertDialogTrigger asChild>
          <Button
            type="button"
            size={size}
            // After a success it stays disabled until the refreshed list removes the row.
            disabled={!canComplete || isLoading || isSuccess}
            aria-label={t('booking.complete.submitFor', { name: student.fullName, time })}
            aria-describedby={canComplete ? undefined : reasonId}
          >
            {t('booking.complete.submit')}
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent
          closeDisabled={isLoading}
          onCloseAutoFocus={(event) => {
            if (!(isSuccess || isConflictError(completeError)) || !onCompleted) return
            event.preventDefault()
            onCompleted()
          }}
        >
          <AlertDialogHeader>
            <AlertDialogTitle>{t('booking.complete.title')}</AlertDialogTitle>
            <AlertDialogDescription>{t('booking.complete.description')}</AlertDialogDescription>
          </AlertDialogHeader>
          <BookingDetails
            studentName={student.fullName}
            tutorName={tutor.fullName}
            subjectName={subjectName}
            startsAt={startsAt}
          />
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
              <PendingLabel pending={isLoading}>{t('booking.complete.submit')}</PendingLabel>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {!canComplete && (
        <p id={reasonId} className="text-xs whitespace-normal text-muted-foreground">
          {t(hasLessonEnded(startsAt, now) ? 'booking.complete.notConfirmed' : 'booking.complete.notEnded')}
        </p>
      )}
    </div>
  )
}
