import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { toast } from 'sonner'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { API_URL } from '@/shared/api'
import { renderWithProviders } from '@/shared/lib/test/render'
import { listMyBookings } from '@/shared/mocks/db'
import { server } from '@/shared/mocks/server'
import { Toaster } from '@/shared/ui/sonner'

import { MyBookingsPage } from './MyBookingsPage'

const listUrl = `${API_URL}/bookings/me`

function renderPage(route = '/bookings') {
  const { router } = renderWithProviders(
    <>
      <MyBookingsPage />
      <Toaster />
    </>,
    { route },
  )
  return { router, user: userEvent.setup() }
}

afterEach(() => {
  toast.dismiss()
  vi.unstubAllGlobals()
})

describe('MyBookingsPage', () => {
  it('shows both sections, with a cancel button only on pending and confirmed', async () => {
    renderPage()
    const upcoming = await screen.findByRole('region', { name: 'Kelgusi darslar' })
    const past = screen.getByRole('region', { name: 'Oʻtgan va bekor qilinganlar' })

    const cards = within(upcoming).getAllByRole('listitem')
    expect(cards).toHaveLength(3)
    for (const card of cards) {
      expect(card).toHaveTextContent(/Kutilmoqda|Tasdiqlangan/)
      expect(within(card).getByRole('button', { name: /^Bekor qilish/ })).toBeInTheDocument()
    }
    expect(within(past).getAllByRole('listitem')).toHaveLength(6)
    expect(within(past).getAllByText('Oʻtkazildi').length).toBeGreaterThan(0)
    expect(within(past).getAllByText('Bekor qilingan').length).toBeGreaterThan(0)
    expect(within(past).queryByRole('button')).not.toBeInTheDocument()
  })

  it('shows a table on desktop', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }))
    renderPage()

    const table = await screen.findByRole('table', { name: 'Kelgusi darslar' })
    expect(within(table).getAllByRole('columnheader').map((th) => th.textContent)).toEqual([
      'Ustoz',
      'Fan',
      'Sana va vaqt',
      'Narx',
      'Holat',
      'Amal',
    ])
    const row = within(table).getByRole('row', { name: /Aziz Karimov/ })
    expect(row).toHaveTextContent('Ingliz tili')
    // textContent: toHaveTextContent would turn U+00A0 into plain spaces.
    expect(row.textContent).toContain('150\u00A0000\u00A0soʻm / soat')
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument()
  })

  it('cancelling moves the booking to the second section and shows the toast', async () => {
    const { user } = renderPage()
    const upcoming = await screen.findByRole('region', { name: 'Kelgusi darslar' })
    const card = within(upcoming).getByRole('heading', { name: 'Aziz Karimov' }).closest('li')!
    await user.click(within(card).getByRole('button', { name: /^Bekor qilish/ }))
    await user.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Bekor qilish' }))

    expect(await screen.findByText('Band qilish bekor qilindi')).toBeInTheDocument()
    await waitFor(() =>
      expect(within(upcoming).queryByRole('heading', { name: 'Aziz Karimov' })).not.toBeInTheDocument(),
    )
    const past = screen.getByRole('region', { name: 'Oʻtgan va bekor qilinganlar' })
    expect(within(past).getAllByRole('listitem')).toHaveLength(7)
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus()
  })

  it('empty state links to the catalog', async () => {
    server.use(http.get(listUrl, () => HttpResponse.json({ items: [], total: 0, page: 1, limit: 20 })))
    renderPage()

    expect(await screen.findByRole('heading', { name: 'Hali band qilishlar yoʻq' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ustoz topish' })).toHaveAttribute('href', '/tutors')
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

    expect(await screen.findByRole('heading', { name: 'Band qilishlarni yuklab boʻlmadi' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Qayta urinish' }))
    expect(await screen.findByRole('region', { name: 'Kelgusi darslar' })).toBeInTheDocument()
  })

  it('more than one page: pagination asks for the next page', async () => {
    const all = listMyBookings()
    server.use(
      http.get(listUrl, ({ request }) => {
        const page = Number(new URL(request.url).searchParams.get('page'))
        return HttpResponse.json({ items: page === 1 ? all.slice(0, 8) : all.slice(8), total: 21, page, limit: 20 })
      }),
    )
    const { user, router } = renderPage()
    await user.click(await screen.findByRole('link', { name: 'Keyingi' }))

    expect(router.state.location.search).toBe('?page=2')
    await waitFor(() => expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(1))
  })
})
