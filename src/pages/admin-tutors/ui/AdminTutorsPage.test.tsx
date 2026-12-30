import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { toast } from 'sonner'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { API_URL } from '@/shared/api'
import { renderWithProviders } from '@/shared/lib/test/render'
import { listTutors, setTutorApproved } from '@/shared/mocks/db'
import { setDevRole } from '@/shared/mocks/dev-role'
import { server } from '@/shared/mocks/server'
import { Toaster } from '@/shared/ui/sonner'

import { AdminTutorsPage } from './AdminTutorsPage'

const listUrl = `${API_URL}/admin/tutors`

function renderPage(route = '/admin/tutors') {
  const { router } = renderWithProviders(
    <>
      <AdminTutorsPage />
      <Toaster />
    </>,
    { route },
  )
  return { router, user: userEvent.setup() }
}

const list = () => screen.findByRole('list', { name: 'Tasdiq kutayotgan ustozlar' })
const cardOf = (container: HTMLElement, name: string) =>
  within(container).getByRole('heading', { name }).closest('li')!

beforeEach(() => setDevRole('admin'))
afterEach(() => {
  toast.dismiss()
  vi.unstubAllGlobals()
})

describe('AdminTutorsPage', () => {
  it('shows cards on mobile', async () => {
    renderPage()
    const cards = await list()

    expect(within(cards).getAllByRole('listitem')).toHaveLength(7)
    expect(screen.getByText('Jami 7 ta ariza')).toBeInTheDocument()
    const card = cardOf(cards, 'Sherzod Aliyev')
    expect(card).toHaveTextContent('Matematika')
    expect(card.textContent).toContain('110\u00A0000\u00A0soʻm / soat')
    expect(card).toHaveTextContent('20-dekabr, 10:00')
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })

  it('shows a table on desktop', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }))
    renderPage()

    const table = await screen.findByRole('table', { name: 'Tasdiq kutayotgan ustozlar' })
    expect(within(table).getAllByRole('columnheader').map((th) => th.textContent)).toEqual([
      'Ustoz',
      'Fan',
      'Narx / soat',
      'Roʻyxatdan oʻtgan',
      'Amal',
    ])
    const row = within(table).getByRole('row', { name: /Sherzod Aliyev/ })
    expect(row).toHaveTextContent('Matematika')
    expect(row.textContent).toContain('110\u00A0000\u00A0soʻm')
    expect(row).toHaveTextContent('20-dekabr, 10:00')
    expect(within(row).getByRole('button', { name: 'Tasdiqlash: Sherzod Aliyev' })).toBeEnabled()
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument()
  })

  it('approve removes the tutor from the list and focuses the heading', async () => {
    const { user } = renderPage()
    await user.click(within(cardOf(await list(), 'Malika Tursunova')).getByRole('button', { name: /^Tasdiqlash/ }))
    await user.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Tasdiqlash' }))

    expect(await screen.findByText('Ustoz tasdiqlandi')).toBeInTheDocument()
    expect(await screen.findByText('Jami 6 ta ariza')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Malika Tursunova' })).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus()
  })

  it('409: toast, and the refetched list loses the tutor', async () => {
    const { user } = renderPage()
    const card = cardOf(await list(), 'Malika Tursunova')
    // Another admin approves while the page is open.
    setTutorApproved(18)
    await user.click(within(card).getByRole('button', { name: /^Tasdiqlash/ }))
    await user.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Tasdiqlash' }))

    expect(await screen.findByText('Holat oʻzgargan, roʻyxat yangilandi')).toBeInTheDocument()
    await waitFor(() => expect(screen.queryByRole('heading', { name: 'Malika Tursunova' })).not.toBeInTheDocument())
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus()
  })

  it('empty state; the button asks again', async () => {
    server.use(http.get(listUrl, () => HttpResponse.json({ items: [], total: 0, page: 1, limit: 20 }), { once: true }))
    const { user } = renderPage()

    expect(await screen.findByRole('heading', { name: 'Tasdiq kutayotgan ustozlar yoʻq' })).toBeInTheDocument()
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
    expect(screen.getByLabelText('Arizalar yuklanmoqda')).toHaveAttribute('aria-busy', 'true')

    expect(await screen.findByRole('heading', { name: 'Arizalarni yuklab boʻlmadi' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Qayta urinish' }))
    expect(await list()).toBeInTheDocument()
  })

  it('pagination asks for the next page; a page past the end goes back to the first', async () => {
    const all = listTutors().filter((tutor) => !tutor.isApproved)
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
    expect(await screen.findByRole('heading', { level: 2, name: all[3].fullName })).toBeInTheDocument()

    await router.navigate('/admin/tutors?page=9')
    await waitFor(() => expect(router.state.location.search).toBe(''))
    expect(await screen.findByRole('heading', { level: 2, name: all[0].fullName })).toBeInTheDocument()
  })
})
