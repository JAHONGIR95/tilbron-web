import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { toast } from 'sonner'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { API_URL } from '@/shared/api'
import { renderWithProviders } from '@/shared/lib/test/render'
import { listMyBookings, setBookingStatus } from '@/shared/mocks/db'
import { setDevRole } from '@/shared/mocks/dev-role'
import { server } from '@/shared/mocks/server'
import { Toaster } from '@/shared/ui/sonner'

import { TutorRequestsPage } from './TutorRequestsPage'

const listUrl = `${API_URL}/bookings/me`

function renderPage(route = '/tutor/requests') {
  const { router } = renderWithProviders(
    <>
      <TutorRequestsPage />
      <Toaster />
    </>,
    { route },
  )
  return { router, user: userEvent.setup() }
}

const tab = (name: RegExp) => screen.getByRole('tab', { name })
const pendingList = () => screen.findByRole('list', { name: 'Kutilayotgan soʻrovlar' })
const confirmedList = () => screen.findByRole('list', { name: 'Tasdiqlangan darslar' })
const cardOf = (list: HTMLElement, name: string) => within(list).getByRole('heading', { name }).closest('li')!

function cancelAll(status: 'pending' | 'confirmed') {
  for (const b of listMyBookings('tutor')) if (b.status === status) setBookingStatus(b.id, 'cancelled')
}

beforeEach(() => setDevRole('tutor'))
afterEach(() => {
  toast.dismiss()
  vi.unstubAllGlobals()
})

describe('TutorRequestsPage: tabs and the URL', () => {
  it('opens pending without ?tab=, with counts on both tabs', async () => {
    renderPage()

    const list = await pendingList()
    expect(within(list).getAllByRole('listitem')).toHaveLength(3)
    expect(tab(/^Kutilmoqda\s*3 ta$/)).toHaveAttribute('aria-selected', 'true')
    await waitFor(() => expect(tab(/^Tasdiqlangan\s*2 ta$/)).toHaveAttribute('aria-selected', 'false'))
  })

  it('a click writes the tab to the URL and drops ?page=; Back returns', async () => {
    const { router, user } = renderPage('/tutor/requests?tab=pending')
    await pendingList()

    await user.click(tab(/^Tasdiqlangan/))
    expect(router.state.location.search).toBe('?tab=confirmed')
    expect(within(await confirmedList()).getAllByRole('listitem')).toHaveLength(2)

    await act(() => router.navigate(-1))
    expect(tab(/^Kutilmoqda/)).toHaveAttribute('aria-selected', 'true')
    expect(await pendingList()).toBeInTheDocument()
  })

  it.each([
    ['?tab=confirmed', /^Tasdiqlangan/],
    ['?tab=pending', /^Kutilmoqda/],
    ['?tab=boshqa', /^Kutilmoqda/],
  ])('%s opens the right tab', (search, name) => {
    renderPage(`/tutor/requests${search}`)
    expect(tab(name)).toHaveAttribute('aria-selected', 'true')
  })
})

describe('TutorRequestsPage: rows', () => {
  it('sorts by the soonest lesson; pending has both actions, confirmed only the cancel', async () => {
    const { user } = renderPage()
    const list = await pendingList()
    const soonest = listMyBookings('tutor').filter((b) => b.status === 'pending').at(-1)!
    const cards = within(list).getAllByRole('listitem')
    expect(cards[0]).toHaveTextContent(soonest.student.fullName)
    for (const card of cards) {
      expect(card).toHaveTextContent(/Yuborilgan: \d+-\w+, \d\d:\d\d/)
      expect(within(card).getByRole('button', { name: /^Tasdiqlash/ })).toBeInTheDocument()
      expect(within(card).getByRole('button', { name: /^Bekor qilish/ })).toBeInTheDocument()
    }

    await user.click(tab(/^Tasdiqlangan/))
    const confirmed = await confirmedList()
    expect(within(confirmed).queryByRole('button', { name: /^Tasdiqlash/ })).not.toBeInTheDocument()
    expect(within(confirmed).getAllByRole('button', { name: /^Bekor qilish/ })).toHaveLength(2)
  })

  it('shows a table on desktop', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }))
    renderPage()

    const table = await screen.findByRole('table', { name: 'Kutilayotgan soʻrovlar' })
    expect(within(table).getAllByRole('columnheader').map((th) => th.textContent)).toEqual([
      'Oʻquvchi',
      'Dars vaqti',
      'Yuborilgan',
      'Holat',
      'Amallar',
    ])
    expect(within(table).getByRole('row', { name: /Bekzod Olimov/ })).toHaveTextContent('Kutilmoqda')
  })

  it('confirm moves the request to the other tab, updates the counts and focuses the heading', async () => {
    const { user } = renderPage()
    const card = cardOf(await pendingList(), 'Bekzod Olimov')
    await user.click(within(card).getByRole('button', { name: /^Tasdiqlash/ }))

    expect(await screen.findByText('Dars tasdiqlandi')).toBeInTheDocument()
    await waitFor(() => expect(tab(/^Kutilmoqda\s*2 ta$/)).toBeInTheDocument())
    await waitFor(() => expect(tab(/^Tasdiqlangan\s*3 ta$/)).toBeInTheDocument())
    expect(screen.queryByRole('heading', { name: 'Bekzod Olimov' })).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus()
  })

  it('409 on confirm: toast, and the refetched list loses the request', async () => {
    const { user } = renderPage()
    const card = cardOf(await pendingList(), 'Madina Qodirova')
    // The student cancels while the page is open.
    setBookingStatus(listMyBookings('tutor').find((b) => b.student.fullName === 'Madina Qodirova')!.id, 'cancelled')
    await user.click(within(card).getByRole('button', { name: /^Tasdiqlash/ }))

    expect(await screen.findByText('Holat oʻzgargan, roʻyxat yangilandi')).toBeInTheDocument()
    await waitFor(() => expect(screen.queryByRole('heading', { name: 'Madina Qodirova' })).not.toBeInTheDocument())
    expect(tab(/^Kutilmoqda\s*2 ta$/)).toBeInTheDocument()
  })

  it('a confirm removes the retry of an earlier failed cancel of the same request', async () => {
    server.use(http.post(`${API_URL}/bookings/:id/cancel`, () => HttpResponse.error(), { once: true }))
    const { user } = renderPage()
    const card = cardOf(await pendingList(), 'Bekzod Olimov')
    await user.click(within(card).getByRole('button', { name: /^Bekor qilish/ }))
    await user.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Bekor qilish' }))
    expect(await screen.findByRole('button', { name: 'Qayta urinish' })).toBeInTheDocument()

    await user.click(within(card).getByRole('button', { name: /^Tasdiqlash/ }))

    expect(await screen.findByText('Dars tasdiqlandi')).toBeInTheDocument()
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Qayta urinish' })).not.toBeInTheDocument())
  })

  it('409 on cancel: the refetched list loses the lesson and the heading takes the focus', async () => {
    const { user } = renderPage('/tutor/requests?tab=confirmed')
    const card = cardOf(await confirmedList(), 'Otabek Nazarov')
    setBookingStatus(listMyBookings('tutor').find((b) => b.student.fullName === 'Otabek Nazarov')!.id, 'cancelled')
    await user.click(within(card).getByRole('button', { name: /^Bekor qilish/ }))
    await user.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Bekor qilish' }))

    expect(await screen.findByText('Bekor qilib boʻlmadi')).toBeInTheDocument()
    await waitFor(() => expect(screen.queryByRole('heading', { name: 'Otabek Nazarov' })).not.toBeInTheDocument())
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus()
  })

  it('cancel removes the lesson from the confirmed tab', async () => {
    const { user } = renderPage('/tutor/requests?tab=confirmed')
    const card = cardOf(await confirmedList(), 'Otabek Nazarov')
    await user.click(within(card).getByRole('button', { name: /^Bekor qilish/ }))
    await user.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Bekor qilish' }))

    expect(await screen.findByText('Dars bekor qilindi')).toBeInTheDocument()
    await waitFor(() => expect(screen.queryByRole('heading', { name: 'Otabek Nazarov' })).not.toBeInTheDocument())
  })
})

describe('TutorRequestsPage: states', () => {
  it('empty pending leads to the confirmed tab', async () => {
    cancelAll('pending')
    const { router, user } = renderPage()

    expect(await screen.findByRole('heading', { name: 'Yangi soʻrovlar yoʻq' })).toBeInTheDocument()
    expect(tab(/^Kutilmoqda$/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Tasdiqlangan darslarni koʻrish' }))
    expect(router.state.location.search).toBe('?tab=confirmed')
    expect(await confirmedList()).toBeInTheDocument()
  })

  it('empty confirmed', async () => {
    cancelAll('confirmed')
    renderPage('/tutor/requests?tab=confirmed')
    expect(await screen.findByRole('heading', { name: 'Tasdiqlangan darslar yoʻq' })).toBeInTheDocument()
  })

  it.each(['pending', 'confirmed'] as const)('%s fails alone: error with a retry', async (failing) => {
    let failed = false
    server.use(
      http.get(listUrl, ({ request }) => {
        if (failed || new URL(request.url).searchParams.get('status') !== failing) return undefined
        failed = true
        return HttpResponse.json({ message: 'x', error: 'Internal Server Error', statusCode: 500 }, { status: 500 })
      }),
    )
    const { user } = renderPage(`/tutor/requests?tab=${failing}`)

    expect(await screen.findByRole('heading', { name: 'Soʻrovlarni yuklab boʻlmadi' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Qayta urinish' }))
    expect(await (failing === 'pending' ? pendingList() : confirmedList())).toBeInTheDocument()
  })

  it('pagination keeps the tab; a page past the end goes back to the first', async () => {
    const all = listMyBookings('tutor').filter((b) => b.status === 'pending')
    server.use(
      http.get(listUrl, ({ request }) => {
        const page = Number(new URL(request.url).searchParams.get('page'))
        return HttpResponse.json({ items: page === 1 ? all : [], total: 21, page, limit: 20 })
      }),
    )
    const { router, user } = renderPage('/tutor/requests?tab=pending')
    const next = await screen.findByRole('link', { name: 'Keyingi' })
    expect(next).toHaveAttribute('href', '/tutor/requests?tab=pending&page=2')
    await user.click(next)

    await waitFor(() => expect(router.state.location.search).toBe('?tab=pending'))
    expect(await pendingList()).toBeInTheDocument()
  })
})
