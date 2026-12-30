import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { delay, http, HttpResponse } from 'msw'
import { toast } from 'sonner'
import { afterEach, describe, expect, it, vi } from 'vitest'

import type { BookingListItem, BookingStatus } from '@/entities/booking'
import { API_URL } from '@/shared/api'
import { renderWithProviders } from '@/shared/lib/test/render'
import { listAllBookings } from '@/shared/mocks/db'
import { setDevRole } from '@/shared/mocks/dev-role'
import { server } from '@/shared/mocks/server'
import { Toaster } from '@/shared/ui/sonner'

import { CompleteBooking } from './CompleteBooking'

const lesson = (status: BookingStatus = 'confirmed'): BookingListItem => ({
  id: 28,
  studentId: 4,
  tutorId: 3,
  startsAt: '2026-12-22T05:00:00.000Z',
  status,
  createdAt: '2026-12-20T07:17:52.379Z',
  tutor: { id: 3, fullName: 'Sardor Toshmatov', subjectId: 3, pricePerHourTiyin: 13_000_000 },
  student: { id: 4, fullName: 'Bekzod Olimov' },
})
const END = Date.parse('2026-12-22T06:00:00.000Z')
const completeUrl = `${API_URL}/bookings/:id/complete`

function renderComplete({ booking = lesson(), now = END }: { booking?: BookingListItem; now?: number } = {}) {
  const onCompleted = vi.fn()
  renderWithProviders(
    <>
      <CompleteBooking booking={booking} subjectName="Fizika" now={now} onCompleted={onCompleted} />
      <Toaster />
    </>,
  )
  return { user: userEvent.setup(), onCompleted, trigger: screen.getByRole('button', { name: /^Yakunlash: / }) }
}

const dialog = () => screen.getByRole('alertdialog', { name: 'Darsni yakunlaysizmi?' })
const submitButton = () => within(dialog()).getByRole('button', { name: 'Yakunlash' })

afterEach(() => {
  toast.dismiss()
})

describe('CompleteBooking', () => {
  it('is disabled with a visible reason until the lesson has ended', () => {
    const { trigger } = renderComplete({ now: END - 60_000 })

    expect(trigger).toBeDisabled()
    expect(trigger).toHaveAccessibleDescription('Dars hali tugamagan')
    expect(screen.getByText('Dars hali tugamagan')).toBeVisible()
  })

  it('is disabled with another reason when the lesson is not confirmed', () => {
    const { trigger } = renderComplete({ booking: lesson('cancelled') })

    expect(trigger).toBeDisabled()
    expect(trigger).toHaveAccessibleDescription('Dars tasdiqlangan holatda emas')
  })

  it('names both sides in the dialog, sends one request, then shows the toast', async () => {
    let calls = 0
    server.use(
      http.post(completeUrl, async () => {
        calls += 1
        await delay(50)
        return HttpResponse.json(lesson('completed'))
      }),
    )
    const { user, trigger, onCompleted } = renderComplete()
    expect(trigger).toHaveAccessibleName('Yakunlash: Bekzod Olimov, Seshanba, 22-dekabr, 10:00')
    expect(trigger).not.toHaveAccessibleDescription()
    await user.click(trigger)
    for (const text of ['Bekzod Olimov', 'Sardor Toshmatov', 'Fizika', 'Seshanba, 22-dekabr, 10:00']) {
      expect(within(dialog()).getByText(text)).toBeInTheDocument()
    }
    const submit = submitButton()
    await user.click(submit)
    expect(submit).toBeDisabled()
    expect(submit).toHaveTextContent('Kuting…')
    await user.click(submit)

    expect(await screen.findByText('Dars yakunlandi')).toBeInTheDocument()
    expect(calls).toBe(1)
    await waitFor(() => expect(onCompleted).toHaveBeenCalledOnce())
  })

  it('409: says that the status has changed, without a retry', async () => {
    server.use(
      http.post(completeUrl, () =>
        HttpResponse.json({ message: 'x', error: 'Conflict', statusCode: 409 }, { status: 409 }),
      ),
    )
    const { user, trigger, onCompleted } = renderComplete()
    await user.click(trigger)
    await user.click(submitButton())

    expect(await screen.findByText('Holat oʻzgargan, roʻyxat yangilandi')).toBeInTheDocument()
    expect(screen.getByText('Bu dars allaqachon yakunlangan yoki bekor qilingan.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Qayta urinish' })).not.toBeInTheDocument()
    await waitFor(() => expect(onCompleted).toHaveBeenCalledOnce())
  })

  it('400: the device clock is ahead of the server; no retry, the lesson stays', async () => {
    setDevRole('admin')
    const future = listAllBookings().findLast((b) => b.status === 'confirmed')!
    const { user, trigger, onCompleted } = renderComplete({
      booking: future,
      now: Date.parse(future.startsAt) + 3_600_000,
    })
    await user.click(trigger)
    await user.click(submitButton())

    expect(await screen.findByText('Dars hali tugamagan')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Qayta urinish' })).not.toBeInTheDocument()
    expect(onCompleted).not.toHaveBeenCalled()
    await waitFor(() => expect(trigger).toHaveFocus())
  })

  it('other errors: the toast retries the request', async () => {
    let calls = 0
    server.use(
      http.post(completeUrl, () => {
        calls += 1
        return calls === 1 ? HttpResponse.error() : HttpResponse.json(lesson('completed'))
      }),
    )
    const { user, trigger } = renderComplete()
    await user.click(trigger)
    await user.click(submitButton())
    expect(await screen.findByText('Yakunlab boʻlmadi')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Qayta urinish' }))

    expect(await screen.findByText('Dars yakunlandi')).toBeInTheDocument()
    expect(calls).toBe(2)
  })
})
