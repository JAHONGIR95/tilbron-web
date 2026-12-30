import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import {
  BookingDetails,
  type BookingListItem,
  canCancelBooking,
  useCancelBookingMutation,
} from '@/entities/booking'
import { formatDateTime, isConflictError } from '@/shared/lib'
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

type CancelBookingProps = {
  booking: BookingListItem
  subjectName: string
  /** The row is about to move to another section: the page takes the focus. */
  onCancelled?: () => void
  size?: 'sm' | 'lg'
  className?: string
}

/** "Bekor qilish" with a confirm dialog. Renders nothing when the status does not allow it. */
export function CancelBooking({ booking, subjectName, onCancelled, size = 'sm', className }: CancelBookingProps) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const [cancelBooking, { isLoading, isSuccess }] = useCancelBookingMutation()

  if (!canCancelBooking(booking.status)) return null

  const { id, tutorId, tutor, startsAt } = booking
  const time = formatDateTime(startsAt)
  const errorKey = `cancel-booking-${id}`

  const submit = async () => {
    dismissError(errorKey)
    setOpen(true)
    const { error } = await cancelBooking({ id, tutorId })
    setOpen(false)

    if (!error) {
      notifySuccess(t('booking.cancel.success'), {
        description: t('booking.cancel.successDescription', { name: tutor.fullName, time }),
      })
    } else if (isConflictError(error)) {
      notifyError(t('booking.cancel.error'), { key: errorKey, description: t('booking.cancel.conflict') })
    } else {
      notifyError(t('booking.cancel.error'), {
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
          variant="outline"
          size={size}
          className={className}
          // Cancelled already; the refreshed list removes this button in a moment.
          disabled={isSuccess}
          aria-label={t('booking.cancel.submitFor', { name: tutor.fullName, time })}
        >
          {t('booking.cancel.submit')}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent
        closeDisabled={isLoading}
        onCloseAutoFocus={(event) => {
          if (!isSuccess || !onCancelled) return
          event.preventDefault()
          onCancelled()
        }}
      >
        <AlertDialogHeader>
          <AlertDialogTitle>{t('booking.cancel.title')}</AlertDialogTitle>
          <AlertDialogDescription>{t('booking.cancel.description')}</AlertDialogDescription>
        </AlertDialogHeader>
        <BookingDetails tutorName={tutor.fullName} subjectName={subjectName} startsAt={startsAt} />
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isLoading}>{t('common.back')}</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={isLoading}
            aria-busy={isLoading || undefined}
            onClick={(event) => {
              // Stay open until the server answers.
              event.preventDefault()
              void submit()
            }}
          >
            <PendingLabel pending={isLoading}>{t('booking.cancel.submit')}</PendingLabel>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
