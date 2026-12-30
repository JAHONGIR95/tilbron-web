import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { generatePath, Link } from 'react-router'
import { CircleAlert } from 'lucide-react'

import { type Booking, BookingDetails, useCreateBookingMutation } from '@/entities/booking'
import { ROUTES } from '@/shared/config'
import { getErrorStatus } from '@/shared/lib'
import { Alert, AlertTitle } from '@/shared/ui/alert'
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

const ERROR_KEY = 'create-booking'

/**
 * Why this slot cannot be booked at all, so only another time helps: 409 taken,
 * 400 refused (it started while the page was open). Undefined for errors worth a retry.
 */
function getBlockedReason(error: Parameters<typeof getErrorStatus>[0]) {
  const status = getErrorStatus(error)
  if (status === 409) return 'booking.create.conflict' as const
  if (status === 400) return 'booking.create.unavailable' as const
  return undefined
}

type CreateBookingProps = {
  tutorId: number
  /** ISO string, UTC. */
  startsAt: string
  tutorName: string
  subjectName: string
  pricePerHourTiyin: number
  onBooked: (booking: Booking) => void
}

/** "Band qilish" with a confirm dialog. A taken slot keeps the dialog open and offers another time. */
export function CreateBooking({
  tutorId,
  startsAt,
  tutorName,
  subjectName,
  pricePerHourTiyin,
  onBooked,
}: CreateBookingProps) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const [createBooking, { isLoading, error }] = useCreateBookingMutation()
  const blockedReason = getBlockedReason(error)
  const isBlocked = blockedReason !== undefined

  // The error toast offers a retry of this booking, so it leaves with the page.
  const mountedRef = useRef(false)
  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      dismissError(ERROR_KEY)
    }
  }, [])

  // The submit button that had the focus is disabled now.
  const otherTimeRef = useRef<HTMLAnchorElement>(null)
  const pageOtherTimeRef = useRef<HTMLAnchorElement>(null)
  useEffect(() => {
    if (isBlocked) otherTimeRef.current?.focus()
  }, [isBlocked])

  const submit = async () => {
    dismissError(ERROR_KEY)
    setOpen(true)
    const result = await createBooking({ tutorId, startsAt })
    const reason = getBlockedReason(result.error)

    if (!mountedRef.current) {
      // The user left (browser Back) while the request ran: tell them how it ended.
      if (result.data) {
        notifySuccess(t('pages.booking.successTitle'), { description: t('pages.booking.successDescription') })
      } else {
        notifyError(t('booking.create.error'), {
          key: ERROR_KEY,
          description: t(reason ?? 'states.errorDescription'),
        })
      }
      return
    }

    if (result.data) {
      onBooked(result.data)
    } else if (!reason) {
      setOpen(false)
      notifyError(t('booking.create.error'), {
        key: ERROR_KEY,
        description: t('states.errorDescription'),
        onRetry: () => void submit(),
      })
    }
  }

  const blockedAlert = blockedReason && (
    <Alert variant="destructive">
      <CircleAlert aria-hidden />
      <AlertTitle>{t(blockedReason)}</AlertTitle>
    </Alert>
  )
  const tutorPath = generatePath(ROUTES.tutorProfile, { tutorId: String(tutorId) })

  return (
    <AlertDialog open={open} onOpenChange={(next) => !isLoading && setOpen(next)}>
      {isBlocked && !open ? (
        <div className="flex flex-col gap-4">
          {blockedAlert}
          <Button asChild size="lg" className="w-full">
            <Link ref={pageOtherTimeRef} to={tutorPath}>
              {t('booking.create.otherTime')}
            </Link>
          </Button>
        </div>
      ) : (
        <AlertDialogTrigger asChild>
          <Button type="button" size="lg" className="w-full">
            {t('booking.create.submit')}
          </Button>
        </AlertDialogTrigger>
      )}
      <AlertDialogContent
        closeDisabled={isLoading}
        onCloseAutoFocus={(event) => {
          // The trigger is replaced by the alert and this link.
          if (!isBlocked) return
          event.preventDefault()
          pageOtherTimeRef.current?.focus()
        }}
      >
        <AlertDialogHeader>
          <AlertDialogTitle>{t('booking.create.title')}</AlertDialogTitle>
        </AlertDialogHeader>
        {blockedAlert}
        <BookingDetails
          tutorName={tutorName}
          subjectName={subjectName}
          startsAt={startsAt}
          pricePerHourTiyin={pricePerHourTiyin}
        />
        <AlertDialogDescription className={isBlocked ? 'sr-only' : undefined}>
          {t(blockedReason ?? 'booking.create.note')}
        </AlertDialogDescription>
        <AlertDialogFooter>
          {isBlocked ? (
            <Button asChild variant="outline">
              <Link ref={otherTimeRef} to={tutorPath}>
                {t('booking.create.otherTime')}
              </Link>
            </Button>
          ) : (
            <AlertDialogCancel disabled={isLoading}>{t('common.back')}</AlertDialogCancel>
          )}
          <AlertDialogAction
            disabled={isLoading || isBlocked}
            aria-busy={isLoading || undefined}
            onClick={(event) => {
              // Stay open until the server answers.
              event.preventDefault()
              void submit()
            }}
          >
            <PendingLabel pending={isLoading}>{t('booking.create.submit')}</PendingLabel>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
