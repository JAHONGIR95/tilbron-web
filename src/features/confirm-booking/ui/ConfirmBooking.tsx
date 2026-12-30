import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Check } from 'lucide-react'

import { bookingErrorKey, type BookingListItem, useConfirmBookingMutation } from '@/entities/booking'
import { formatDateTime, isConflictError } from '@/shared/lib'
import { Button } from '@/shared/ui/button'
import { PendingLabel } from '@/shared/ui/pending-label'
import { dismissError, notifyError, notifySuccess } from '@/shared/ui/toast'

type ConfirmBookingProps = {
  booking: BookingListItem
  /** The row is about to leave the list with the focus on it: the page takes the focus. */
  onFocusLost?: () => void
  size?: 'sm' | 'lg'
  className?: string
}

/** "Tasdiqlash" on a pending request; no dialog. Renders nothing in any other status. */
export function ConfirmBooking({ booking, onFocusLost, size = 'sm', className }: ConfirmBookingProps) {
  const { t } = useTranslation()
  const buttonRef = useRef<HTMLButtonElement>(null)
  const [confirmBooking, { isLoading, isSuccess, isError }] = useConfirmBookingMutation()

  // The disabled button lost the focus; give it back when the user can try again.
  useEffect(() => {
    if (isError && document.activeElement === document.body) buttonRef.current?.focus({ preventScroll: true })
  }, [isError])

  if (booking.status !== 'pending') return null

  const { id, student, startsAt } = booking
  const time = formatDateTime(startsAt)
  const errorKey = bookingErrorKey(id)

  // Browsers drop the focus of a disabled button to the body. If the user has
  // moved on to another control meanwhile, leave them there.
  const releaseFocus = () => {
    const active = document.activeElement
    if (!active || active === document.body || active === buttonRef.current) onFocusLost?.()
  }

  const submit = async () => {
    dismissError(errorKey)
    const { error } = await confirmBooking(id)

    if (!error) {
      notifySuccess(t('booking.confirm.success'), {
        description: t('booking.confirm.successDescription', { name: student.fullName, time }),
      })
      releaseFocus()
    } else if (isConflictError(error)) {
      notifyError(t('booking.confirm.error'), { key: errorKey, description: t('booking.confirm.conflict') })
      releaseFocus()
    } else {
      notifyError(t('booking.confirm.error'), {
        key: errorKey,
        description: t('states.errorDescription'),
        onRetry: () => void submit(),
      })
    }
  }

  return (
    <Button
      ref={buttonRef}
      type="button"
      variant="outline"
      size={size}
      className={className}
      // After a success it stays disabled until the refreshed list removes the row.
      disabled={isLoading || isSuccess}
      aria-busy={isLoading || undefined}
      aria-label={t('booking.confirm.submitFor', { name: student.fullName, time })}
      onClick={() => void submit()}
    >
      <PendingLabel pending={isLoading}>
        <Check aria-hidden />
        {t('booking.confirm.submit')}
      </PendingLabel>
    </Button>
  )
}
