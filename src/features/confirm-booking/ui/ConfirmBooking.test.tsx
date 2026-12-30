import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { delay, http, HttpResponse } from 'msw'
import { toast } from 'sonner'
import { afterEach, describe, expect, it, vi } from 'vitest'

import type { BookingListItem, BookingStatus } from '@/entities/booking'
import { API_URL } from '@/shared/api'
import { renderWithProviders } from '@/shared/lib/test/render'
import { server } from '@/shared/mocks/server'
import { Toaster } from '@/shared/ui/sonner'

import { ConfirmBooking } from './ConfirmBooking'

const booking = (status: BookingStatus): BookingListItem => ({
  id: 28,
  studentId: 3,
  tutorId: 1,
  startsAt: '2030-01-20T05:00:00.000Z',
  status,
  createdAt: '2026-12-23T07:17:52.379Z',
  tutor: { id: 1, fullName: 'Aziz Karimov', subjectId: 1, pricePerHourTiyin: 15_000_000 },
  student: { id: 3, fullName: 'Dilnoza Rahimova' },
})

const confirmUrl = `${API_URL}/bookings/:id/confirm`
const buttonName = 'Tasdiqlash: Dilnoza Rahimova, Yakshanba, 20-yanvar, 10:00'

function renderConfirm(status: BookingStatus = 'pending') {
  const onFocusLost = vi.fn()
  renderWithProviders(
    <>
      <ConfirmBooking booking={booking(status)} onFocusLost={onFocusLost} />
      <button type="button">boshqa</button>
      <Toaster />
    </>,
  )
  return { user: userEvent.setup(), onFocusLost }
}

afterEach(() => {
  toast.dismiss()
})

describe('ConfirmBooking', () => {
  it.each(['confirmed', 'completed', 'cancelled'] as const)('%s: no button', (status) => {
    renderConfirm(status)
    expect(screen.queryByRole('button', { name: buttonName })).not.toBeInTheDocument()
  })

  it('sends one request without a dialog, is disabled meanwhile, then shows the toast', async () => {
    let calls = 0
    server.use(
      http.post(confirmUrl, async () => {
        calls += 1
        await delay(50)
        return HttpResponse.json(booking('confirmed'))
      }),
    )
    const { user, onFocusLost } = renderConfirm()
    const button = screen.getByRole('button', { name: buttonName })
    await user.click(button)

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    expect(button).toBeDisabled()
    expect(button).toHaveTextContent('Kuting…')
    await user.click(button)

    expect(await screen.findByText('Dars tasdiqlandi')).toBeInTheDocument()
    expect(screen.getByText('Dilnoza Rahimova · Yakshanba, 20-yanvar, 10:00')).toBeInTheDocument()
    expect(calls).toBe(1)
    expect(onFocusLost).toHaveBeenCalledOnce()
  })

  it('leaves the focus alone when the user has moved on', async () => {
    server.use(
      http.post(confirmUrl, async () => {
        await delay(50)
        return HttpResponse.json(booking('confirmed'))
      }),
    )
    const { user, onFocusLost } = renderConfirm()
    await user.click(screen.getByRole('button', { name: buttonName }))
    await user.click(screen.getByRole('button', { name: 'boshqa' }))

    expect(await screen.findByText('Dars tasdiqlandi')).toBeInTheDocument()
    expect(onFocusLost).not.toHaveBeenCalled()
  })

  it('409: explains that the status has changed, without a retry', async () => {
    server.use(
      http.post(confirmUrl, () =>
        HttpResponse.json({ message: 'x', error: 'Conflict', statusCode: 409 }, { status: 409 }),
      ),
    )
    const { user } = renderConfirm()
    await user.click(screen.getByRole('button', { name: buttonName }))

    expect(await screen.findByText('Holat oʻzgargan, roʻyxat yangilandi')).toBeInTheDocument()
    expect(screen.getByText('Tasdiqlab boʻlmadi')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Qayta urinish' })).not.toBeInTheDocument()
  })

  it('other errors: the toast retries the request', async () => {
    let calls = 0
    server.use(
      http.post(confirmUrl, () => {
        calls += 1
        return calls === 1 ? HttpResponse.error() : HttpResponse.json(booking('confirmed'))
      }),
    )
    const { user } = renderConfirm()
    await user.click(screen.getByRole('button', { name: buttonName }))
    const retry = await screen.findByRole('button', { name: 'Qayta urinish' })
    expect(screen.getByRole('button', { name: buttonName })).toHaveFocus()
    await user.click(retry)

    expect(await screen.findByText('Dars tasdiqlandi')).toBeInTheDocument()
    await waitFor(() => expect(calls).toBe(2))
  })
})
