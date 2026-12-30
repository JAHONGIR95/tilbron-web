import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { toast } from 'sonner'
import { afterEach, describe, expect, it, vi } from 'vitest'

import type { BookingListItem, BookingStatus } from '@/entities/booking'
import { API_URL } from '@/shared/api'
import { renderWithProviders } from '@/shared/lib/test/render'
import { server } from '@/shared/mocks/server'
import { Toaster } from '@/shared/ui/sonner'

import { CancelBooking } from './CancelBooking'

const booking = (status: BookingStatus): BookingListItem => ({
  id: 28,
  studentId: 3,
  tutorId: 13,
  startsAt: '2030-01-20T05:00:00.000Z',
  status,
  createdAt: '2026-12-23T07:17:52.379Z',
  tutor: { id: 13, fullName: 'Rustam Hamidov', subjectId: 2, pricePerHourTiyin: 18_000_000 },
  student: { id: 3, fullName: 'Dilnoza Rahimova' },
})

const cancelUrl = `${API_URL}/bookings/:id/cancel`
const triggerName = 'Bekor qilish: Rustam Hamidov, Yakshanba, 20-yanvar, 10:00'

function renderCancel(status: BookingStatus = 'pending', onCancelled = vi.fn()) {
  renderWithProviders(
    <>
      <CancelBooking booking={booking(status)} subjectName="Matematika" onCancelled={onCancelled} />
      <Toaster />
    </>,
  )
  return { user: userEvent.setup(), onCancelled }
}

async function confirmCancel(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: triggerName }))
  await user.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Bekor qilish' }))
}

afterEach(() => {
  toast.dismiss()
})

describe('CancelBooking', () => {
  it.each([
    ['pending', true],
    ['confirmed', true],
    ['completed', false],
    ['cancelled', false],
  ] as const)('%s: button shown = %s', (status, shown) => {
    renderCancel(status)
    expect(screen.queryAllByRole('button', { name: triggerName })).toHaveLength(shown ? 1 : 0)
  })

  it('asks first: "Ortga" sends nothing', async () => {
    const onRequest = vi.fn()
    server.use(http.post(cancelUrl, onRequest))
    const { user } = renderCancel()

    await user.click(screen.getByRole('button', { name: triggerName }))
    const dialog = screen.getByRole('alertdialog', { name: 'Band qilishni bekor qilasizmi?' })
    expect(dialog).toHaveAccessibleDescription('Bu amalni ortga qaytarib boʻlmaydi.')
    expect(within(dialog).getByText('Matematika')).toBeInTheDocument()
    expect(within(dialog).getByRole('button', { name: 'Ortga' })).toHaveFocus()
    await user.click(within(dialog).getByRole('button', { name: 'Ortga' }))

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    expect(onRequest).not.toHaveBeenCalled()
  })

  it('cancels and shows the success toast', async () => {
    server.use(http.post(cancelUrl, () => HttpResponse.json({ ...booking('cancelled') })))
    const { user, onCancelled } = renderCancel('confirmed')
    await confirmCancel(user)

    expect(await screen.findByText('Band qilish bekor qilindi')).toBeInTheDocument()
    expect(screen.getByText('Rustam Hamidov · Yakshanba, 20-yanvar, 10:00')).toBeInTheDocument()
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    await waitFor(() => expect(onCancelled).toHaveBeenCalledOnce())
  })

  it('409: explains that the status has changed, without a retry', async () => {
    server.use(
      http.post(cancelUrl, () =>
        HttpResponse.json({ message: 'x', error: 'Conflict', statusCode: 409 }, { status: 409 }),
      ),
    )
    const { user } = renderCancel()
    await confirmCancel(user)

    expect(await screen.findByText('Bekor qilib boʻlmadi')).toBeInTheDocument()
    expect(screen.getByText('Band qilish holati oʻzgargan. Roʻyxat yangilandi.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Qayta urinish' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Yopish' })).toBeInTheDocument()
  })

  it('a retry that fails at once still leaves an error toast', async () => {
    let calls = 0
    server.use(
      http.post(cancelUrl, () => {
        calls += 1
        return HttpResponse.error()
      }),
    )
    const { user } = renderCancel()
    await confirmCancel(user)
    await user.click(await screen.findByRole('button', { name: 'Qayta urinish' }))
    await waitFor(() => expect(calls).toBe(2))

    // Sonner removes the first toast 200 ms after the click; the second must survive it.
    await new Promise((resolve) => setTimeout(resolve, 400))
    expect(screen.getByRole('button', { name: 'Qayta urinish' })).toBeInTheDocument()
    expect(screen.getAllByText('Bekor qilib boʻlmadi')).toHaveLength(1)
  })

  it('other errors: the toast retries the request', async () => {
    let calls = 0
    server.use(
      http.post(cancelUrl, () => {
        calls += 1
        return calls === 1 ? HttpResponse.error() : HttpResponse.json(booking('cancelled'))
      }),
    )
    const { user } = renderCancel()
    await confirmCancel(user)

    expect(await screen.findByText('Internet aloqasini tekshirib, qayta urinib koʻring.')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Qayta urinish' }))

    expect(await screen.findByText('Band qilish bekor qilindi')).toBeInTheDocument()
    expect(calls).toBe(2)
  })
})

describe('CancelBooking, tutor', () => {
  it.each([
    ['pending', 'Soʻrovni bekor qilasizmi?', 'Soʻrov bekor qilindi'],
    ['confirmed', 'Darsni bekor qilasizmi?', 'Dars bekor qilindi'],
  ] as const)('%s: names the student and uses the tutor wording', async (status, title, success) => {
    server.use(http.post(cancelUrl, () => HttpResponse.json(booking('cancelled'))))
    const user = userEvent.setup()
    renderWithProviders(
      <>
        <CancelBooking viewer="tutor" booking={booking(status)} />
        <Toaster />
      </>,
    )

    await user.click(
      screen.getByRole('button', { name: 'Bekor qilish: Dilnoza Rahimova, Yakshanba, 20-yanvar, 10:00' }),
    )
    const dialog = screen.getByRole('alertdialog', { name: title })
    expect(within(dialog).getByText('Oʻquvchi')).toBeInTheDocument()
    expect(within(dialog).getByText('Dilnoza Rahimova')).toBeInTheDocument()
    expect(within(dialog).queryByText('Rustam Hamidov')).not.toBeInTheDocument()
    await user.click(within(dialog).getByRole('button', { name: 'Bekor qilish' }))

    expect(await screen.findByText(success)).toBeInTheDocument()
    expect(screen.getByText('Dilnoza Rahimova · Yakshanba, 20-yanvar, 10:00')).toBeInTheDocument()
  })
})
