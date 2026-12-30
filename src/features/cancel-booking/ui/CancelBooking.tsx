import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import {
  BookingDetails,
  bookingErrorKey,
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

type ViewerProps =
  | { viewer?: 'student'; subjectName: string }
  /** The tutor sees the student instead of themselves, and a quieter button next to "Tasdiqlash". */
  | { viewer: 'tutor'; subjectName?: undefined }

type CancelBookingProps = ViewerProps & {
  booking: BookingListItem
  /** Cancelled, now or by somebody else before (409): the row is about to move, the page takes the focus. */
  onCancelled?: () => void
  size?: 'sm' | 'lg'
  className?: string
}

/** "Bekor qilish" with a confirm dialog. Renders nothing when the status does not allow it. */
export function CancelBooking({
  booking,
  viewer = 'student',
  subjectName = '',
  onCancelled,
  size = 'sm',
  className,
}: CancelBookingProps) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const [cancelBooking, { isLoading, isSuccess, error: cancelError }] = useCancelBookingMutation()

  if (!canCancelBooking(booking.status)) return null

  const { id, tutorId, tutor, student, startsAt } = booking
  const isTutor = viewer === 'tutor'
  /** The other side of the lesson. */
  const name = isTutor ? student.fullName : tutor.fullName
  // For the tutor a pending booking is a request and a confirmed one is a lesson.
  const tutorCopy = booking.status === 'confirmed' ? 'lesson' : 'request'
  const time = formatDateTime(startsAt)
  const errorKey = bookingErrorKey(id)

  const submit = async () => {
    dismissError(errorKey)
    setOpen(true)
    const { error } = await cancelBooking({ id, tutorId })
    setOpen(false)

    if (!error) {
      notifySuccess(t(isTutor ? `booking.cancel.${tutorCopy}.success` : 'booking.cancel.success'), {
        description: t('booking.cancel.successDescription', { name, time }),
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
          variant={isTutor ? 'ghost' : 'outline'}
          size={size}
          className={className}
          // Cancelled already; the refreshed list removes this button in a moment.
          disabled={isSuccess}
          aria-label={t('booking.cancel.submitFor', { name, time })}
        >
          {t('booking.cancel.submit')}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent
        closeDisabled={isLoading}
        onCloseAutoFocus={(event) => {
          if (!(isSuccess || isConflictError(cancelError)) || !onCancelled) return
          event.preventDefault()
          onCancelled()
        }}
      >
        <AlertDialogHeader>
          <AlertDialogTitle>
            {t(isTutor ? `booking.cancel.${tutorCopy}.title` : 'booking.cancel.title')}
          </AlertDialogTitle>
          <AlertDialogDescription>{t('booking.cancel.description')}</AlertDialogDescription>
        </AlertDialogHeader>
        {isTutor ? (
          <BookingDetails studentName={name} startsAt={startsAt} />
        ) : (
          <BookingDetails tutorName={name} subjectName={subjectName} startsAt={startsAt} />
        )}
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
