import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { toast } from 'sonner'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { API_URL } from '@/shared/api'
import { renderWithProviders } from '@/shared/lib/test/render'
import { listAllBookings, setBookingStatus } from '@/shared/mocks/db'
import { setDevRole } from '@/shared/mocks/dev-role'
import { server } from '@/shared/mocks/server'
import { Toaster } from '@/shared/ui/sonner'

import { AdminBookingsPage } from './AdminBookingsPage'

const listUrl = `${API_URL}/bookings`

function renderPage(route = '/admin/bookings') {
  const { router } = renderWithProviders(
    <>
      <AdminBookingsPage />
      <Toaster />
    </>,
    { route },
  )
  return { router, user: userEvent.setup() }
}

const list = () => screen.findByRole('list', { name: 'Tasdiqlangan darslar' })

beforeEach(() => setDevRole('admin'))
afterEach(() => {
  toast.dismiss()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

const HOUR_MS = 3_600_000
const confirmed = () => listAllBookings().filter((b) => b.status === 'confirmed')

describe('AdminBookingsPage', () => {
  it('shows cards on mobile; a lesson that has not ended is disabled with the reason', async () => {
    // The page keeps the time of its first render, so compare with the same moment.
    const now = Date.now()
    vi.spyOn(Date, 'now').mockReturnValue(now)
    renderPage()
    const cards = within(await list()).getAllByRole('listitem')
    const lessons = confirmed()

    expect(cards).toHaveLength(lessons.length)
    expect(screen.getByText(`Jami ${lessons.length} ta dars`)).toBeInTheDocument()
    lessons.forEach((lesson, index) => {
      const button = within(cards[index]).getByRole('button', { name: /^Yakunlash/ })
      expect(cards[index]).toHaveTextContent(lesson.student.fullName)
      expect(cards[index]).toHaveTextContent(lesson.tutor.fullName)
      expect(cards[index]).toHaveTextContent('Tasdiqlangan')
      if (Date.parse(lesson.startsAt) + HOUR_MS <= now) {
        expect(button).toBeEnabled()
        expect(cards[index]).not.toHaveTextContent('Dars hali tugamagan')
      } else {
        expect(button).toBeDisabled()
        expect(button).toHaveAccessibleDescription('Dars hali tugamagan')
      }
    })
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })

  it('shows a table on desktop', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }))
    renderPage()

    const table = await screen.findByRole('table', { name: 'Tasdiqlangan darslar' })
    expect(within(table).getAllByRole('columnheader').map((th) => th.textContent)).toEqual([
      'Oʻquvchi',
      'Ustoz',
      'Fan',
      'Dars vaqti',
      'Narx / soat',
      'Holat',
      'Amal',
    ])
    const row = within(table).getByRole('row', { name: /Sardor Toshmatov/ })
    expect(row).toHaveTextContent('Bekzod Olimov')
    expect(row).toHaveTextContent('Fizika')
    expect(row.textContent).toContain('130\u00A0000\u00A0soʻm')
    expect(within(row).getByRole('button', { name: /^Yakunlash/ })).toBeEnabled()

    // The last lesson is days ahead.
    const future = within(table).getAllByRole('row').findLast((r) => within(r).queryByRole('button'))!
    expect(within(future).getByRole('button', { name: /^Yakunlash/ })).toBeDisabled()
    expect(within(future).getByText('Dars hali tugamagan')).toBeVisible()
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument()
  })

  it('complete removes the lesson from the list and focuses the heading', async () => {
    const { user } = renderPage()
    const { id, student } = confirmed()[0]
    const total = confirmed().length
    const [card] = within(await list()).getAllByRole('listitem')
    await user.click(within(card).getByRole('button', { name: /^Yakunlash/ }))
    await user.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Yakunlash' }))

    expect(await screen.findByText('Dars yakunlandi')).toBeInTheDocument()
    expect(screen.getByText(`${student.fullName} bilan dars “Oʻtkazildi” holatiga oʻtdi.`)).toBeInTheDocument()
    expect(await screen.findByText(`Jami ${total - 1} ta dars`)).toBeInTheDocument()
    expect(listAllBookings().find((b) => b.id === id)?.status).toBe('completed')
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus()
  })

  it('409: toast, and the refetched list loses the lesson', async () => {
    const { user } = renderPage()
    const { id } = confirmed()[0]
    const total = confirmed().length
    const [card] = within(await list()).getAllByRole('listitem')
    // Somebody cancels while the page is open.
    setBookingStatus(id, 'cancelled')
    await user.click(within(card).getByRole('button', { name: /^Yakunlash/ }))
    await user.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Yakunlash' }))

    expect(await screen.findByText('Holat oʻzgargan, roʻyxat yangilandi')).toBeInTheDocument()
    expect(await screen.findByText(`Jami ${total - 1} ta dars`)).toBeInTheDocument()
  })

  it('empty state; the button asks again', async () => {
    server.use(http.get(listUrl, () => HttpResponse.json({ items: [], total: 0, page: 1, limit: 20 }), { once: true }))
    const { user } = renderPage()

    expect(await screen.findByRole('heading', { name: 'Yakunlanadigan darslar yoʻq' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Roʻyxatni yangilash' }))
    expect(await list()).toBeInTheDocument()
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveFocus())
  })

  it('error state with a retry', async () => {
    server.use(
      http.get(
        listUrl,
        () => HttpResponse.json({ message: 'x', error: 'Internal Server Error', statusCode: 500 }, { status: 500 }),
        { once: true },
      ),
    )
    const { user } = renderPage()
    expect(screen.getByLabelText('Darslar yuklanmoqda')).toHaveAttribute('aria-busy', 'true')

    expect(await screen.findByRole('heading', { name: 'Darslarni yuklab boʻlmadi' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Qayta urinish' }))
    expect(await list()).toBeInTheDocument()
  })

  it('pagination asks for the next page; a page past the end goes back to the first', async () => {
    const all = confirmed()
    server.use(
      http.get(listUrl, ({ request }) => {
        const page = Number(new URL(request.url).searchParams.get('page'))
        const items = page === 1 ? all.slice(0, 3) : page === 2 ? all.slice(3, 4) : []
        return HttpResponse.json({ items, total: 21, page, limit: 20 })
      }),
    )
    const { user, router } = renderPage()
    await user.click(await screen.findByRole('link', { name: 'Keyingi' }))

    expect(router.state.location.search).toBe('?page=2')
    expect(await screen.findByRole('heading', { level: 2, name: all[3].student.fullName })).toBeInTheDocument()

    await router.navigate('/admin/bookings?page=9')
    await waitFor(() => expect(router.state.location.search).toBe(''))
    expect(await screen.findByRole('heading', { level: 2, name: all[0].student.fullName })).toBeInTheDocument()
  })
})
