import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { delay, http, HttpResponse } from 'msw'
import { toast } from 'sonner'
import { afterEach, describe, expect, it } from 'vitest'

import { API_URL } from '@/shared/api'
import { formatDateTime } from '@/shared/lib'
import { renderWithProviders } from '@/shared/lib/test/render'
import { listFreeSlots } from '@/shared/mocks/db'
import { server } from '@/shared/mocks/server'
import { Toaster } from '@/shared/ui/sonner'

import { BookingPage } from './BookingPage'

const bookingsUrl = `${API_URL}/bookings`
const conflict = () =>
  HttpResponse.json({ message: 'Bu vaqt band', error: 'Conflict', statusCode: 409 }, { status: 409 })

function renderBooking(startsAt: string | null, id = '1') {
  const search = startsAt === null ? '' : `?${new URLSearchParams({ startsAt })}`
  const { router } = renderWithProviders(
    [
      {
        path: '/tutors/:tutorId/book',
        element: (
          <>
            <BookingPage />
            <Toaster />
          </>
        ),
      },
      { path: '/tutors/:tutorId', element: (
          <>
            <h1>Tutor profile</h1>
            <Toaster />
          </>
        ),
      },
    ],
    { route: `/tutors/${id}/book${search}` },
  )
  return { router, user: userEvent.setup() }
}

// The last one: the first may start while the test runs.
const freeSlot = () => listFreeSlots(1).at(-1)!.startsAt

async function openDialog(user: ReturnType<typeof userEvent.setup>) {
  await user.click(await screen.findByRole('button', { name: 'Band qilish' }))
  return screen.getByRole('alertdialog', { name: 'Darsni band qilasizmi?' })
}

afterEach(() => {
  toast.dismiss()
})

describe('BookingPage', () => {
  it('books the slot: summary, dialog, success screen', async () => {
    const startsAt = freeSlot()
    const { user } = renderBooking(startsAt)

    expect(await screen.findByText(formatDateTime(startsAt))).toBeInTheDocument()
    expect(screen.getByText('Aziz Karimov')).toBeInTheDocument()
    expect(screen.getByText('Ingliz tili')).toBeInTheDocument()

    const dialog = await openDialog(user)
    expect(dialog).toHaveAccessibleDescription('Ustoz tasdiqlaguncha band qilish “Kutilmoqda” holatida boʻladi.')
    await user.click(within(dialog).getByRole('button', { name: 'Band qilish' }))

    const heading = await screen.findByRole('heading', { level: 1, name: 'Soʻrov yuborildi' })
    await waitFor(() => expect(heading).toHaveFocus())
    expect(screen.getByText('Ustoz tasdiqlagach, sizga xabar beramiz.')).toBeInTheDocument()
    expect(screen.getByText(formatDateTime(startsAt))).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Band qilishlarim' })).toHaveAttribute('href', '/bookings')
    expect(listFreeSlots(1)).not.toContainEqual({ startsAt })
  })

  it('while submitting: both buttons are disabled and the dialog cannot be closed', async () => {
    server.use(
      http.post(bookingsUrl, async () => {
        await delay('infinite')
      }),
    )
    const { user } = renderBooking(freeSlot())
    const dialog = await openDialog(user)
    await user.click(within(dialog).getByRole('button', { name: 'Band qilish' }))

    expect(await within(dialog).findByRole('button', { name: 'Kuting…' })).toBeDisabled()
    expect(within(dialog).getByRole('button', { name: 'Ortga' })).toBeDisabled()
    await user.keyboard('{Escape}')
    expect(dialog).toBeInTheDocument()
  })

  it('409: says the time is taken and links back to the tutor', async () => {
    server.use(http.post(bookingsUrl, conflict))
    const { user, router } = renderBooking(freeSlot())
    const dialog = await openDialog(user)
    await user.click(within(dialog).getByRole('button', { name: 'Band qilish' }))

    expect(await within(dialog).findByRole('alert')).toHaveTextContent('Bu vaqt band. Boshqa vaqtni tanlang')
    expect(within(dialog).getByRole('button', { name: 'Band qilish' })).toBeDisabled()
    const link = within(dialog).getByRole('link', { name: 'Boshqa vaqt tanlash' })
    expect(link).toHaveAttribute('href', '/tutors/1')
    expect(link).toHaveFocus()

    // Closing the dialog keeps the message and the way out on the page.
    await user.click(within(dialog).getByRole('button', { name: 'Yopish' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Bu vaqt band. Boshqa vaqtni tanlang')
    expect(screen.queryByRole('button', { name: 'Band qilish' })).not.toBeInTheDocument()
    await waitFor(() => expect(screen.getByRole('link', { name: 'Boshqa vaqt tanlash' })).toHaveFocus())

    await user.click(screen.getByRole('link', { name: 'Boshqa vaqt tanlash' }))
    expect(router.state.location.pathname).toBe('/tutors/1')
  })

  it('400 (the slot has started meanwhile): offers another time, no retry', async () => {
    server.use(
      http.post(bookingsUrl, () =>
        HttpResponse.json({ message: 'x', error: 'Bad Request', statusCode: 400 }, { status: 400 }),
      ),
    )
    const { user } = renderBooking(freeSlot())
    const dialog = await openDialog(user)
    await user.click(within(dialog).getByRole('button', { name: 'Band qilish' }))

    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      'Bu vaqtni band qilib boʻlmaydi. Boshqa vaqtni tanlang',
    )
    expect(within(dialog).getByRole('link', { name: 'Boshqa vaqt tanlash' })).toHaveAttribute('href', '/tutors/1')
    expect(screen.queryByRole('button', { name: 'Qayta urinish' })).not.toBeInTheDocument()
  })

  it('leaving while the request runs: a toast tells how it ended', async () => {
    server.use(
      http.post(bookingsUrl, async () => {
        await delay(50)
        return conflict()
      }),
    )
    const { user, router } = renderBooking(freeSlot())
    const dialog = await openDialog(user)
    await user.click(within(dialog).getByRole('button', { name: 'Band qilish' }))
    await act(() => router.navigate('/tutors/1'))

    expect(await screen.findByText('Soʻrovni yuborib boʻlmadi')).toBeInTheDocument()
    expect(screen.getByText('Bu vaqt band. Boshqa vaqtni tanlang')).toBeInTheDocument()
  })

  it('other errors: toast with a retry that books the slot', async () => {
    server.use(http.post(bookingsUrl, () => HttpResponse.error(), { once: true }))
    const { user } = renderBooking(freeSlot())
    const dialog = await openDialog(user)
    await user.click(within(dialog).getByRole('button', { name: 'Band qilish' }))

    expect(await screen.findByText('Soʻrovni yuborib boʻlmadi')).toBeInTheDocument()
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Qayta urinish' }))

    expect(await screen.findByRole('heading', { name: 'Soʻrov yuborildi' })).toBeInTheDocument()
  })

  it.each([null, 'abc', '2020-01-20T05:00:00.000Z'])('startsAt=%j goes back to the tutor profile', async (raw) => {
    const { router } = renderBooking(raw)

    expect(await screen.findByRole('heading', { name: 'Tutor profile' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/tutors/1')
  })

  it('unknown tutor: not found', async () => {
    renderBooking(freeSlot(), '999')
    expect(await screen.findByRole('heading', { name: 'Ustoz topilmadi' })).toBeInTheDocument()
  })
})
