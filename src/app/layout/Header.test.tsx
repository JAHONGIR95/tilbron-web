import { act, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'

import { API_URL } from '@/shared/api'
import { renderWithProviders } from '@/shared/lib/test/render'
import { listMyBookings, setBookingStatus } from '@/shared/mocks/db'
import { setDevRole } from '@/shared/mocks/dev-role'
import { server } from '@/shared/mocks/server'

import { Header } from './Header'

it.each(['guest', 'student'] as const)('%s: Back does not reopen the mobile menu', async (variant) => {
  const user = userEvent.setup()
  const { router } = renderWithProviders(<Header variant={variant} />, { route: '/' })

  await user.click(screen.getByRole('button', { name: 'Menyuni ochish' }))
  await user.click(screen.getAllByRole('link', { name: 'Ustozlar' }).at(-1)!)
  expect(router.state.location.pathname).toBe('/tutors')
  await act(() => router.navigate(-1))

  expect(router.state.location.pathname).toBe('/')
  expect(screen.getByRole('button', { name: 'Menyuni ochish' })).toBeInTheDocument()
})

describe('Header, student', () => {
  it('shows the student sections, the current page and the name', async () => {
    renderWithProviders(<Header variant="student" />, { route: '/bookings' })

    const nav = screen.getByRole('navigation', { name: 'Asosiy menyu' })
    expect(within(nav).getAllByRole('link').map((a) => [a.textContent, a.getAttribute('href')])).toEqual([
      ['Ustozlar', '/tutors'],
      ['Band qilishlarim', '/bookings'],
      ['Profil', '/profile'],
    ])
    expect(within(nav).getByRole('link', { name: 'Band qilishlarim' })).toHaveAttribute('aria-current', 'page')
    expect(await screen.findByText('Dilnoza Rahimova')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Chiqish' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Kirish' })).not.toBeInTheDocument()
  })

  it('opens the mobile menu; a link navigates and closes it', async () => {
    const user = userEvent.setup()
    const { router } = renderWithProviders(<Header variant="student" />, { route: '/bookings' })

    await user.click(screen.getByRole('button', { name: 'Menyuni ochish' }))
    const menu = screen.getByRole('dialog', { name: 'Menyu' })
    expect(within(menu).getByRole('button', { name: 'Chiqish' })).toBeInTheDocument()
    await user.click(within(menu).getByRole('link', { name: 'Profil' }))

    expect(router.state.location.pathname).toBe('/profile')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('Escape closes the menu and returns the focus', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Header variant="student" />, { route: '/bookings' })
    const toggle = screen.getByRole('button', { name: 'Menyuni ochish' })

    await user.click(toggle)
    await user.keyboard('{Escape}')

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(toggle).toHaveFocus()
  })

  it('still works when the profile fails to load', async () => {
    server.use(http.get(`${API_URL}/students/me`, () => HttpResponse.error()))
    renderWithProviders(<Header variant="student" />, { route: '/bookings' })

    expect(await screen.findByRole('link', { name: 'Profil' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Chiqish' })).toBeInTheDocument()
  })
})

describe('Header, tutor', () => {
  beforeEach(() => setDevRole('tutor'))

  it('shows the tutor sections, the number of pending requests and the name', async () => {
    renderWithProviders(<Header variant="tutor" />, { route: '/tutor/requests?tab=confirmed' })

    const requests = await screen.findByRole('link', { name: /^Soʻrovlar\s*3 ta yangi$/ })
    expect(requests).toHaveAttribute('href', '/tutor/requests')
    expect(requests).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Profil' })).toHaveAttribute('href', '/tutor/profile')
    expect(await screen.findByText('Aziz Karimov')).toBeInTheDocument()
    expect(screen.getByText('Ustoz')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Chiqish' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Ustozlar' })).not.toBeInTheDocument()
  })

  it('shows no count without pending requests', async () => {
    for (const { id, status } of listMyBookings('tutor')) if (status === 'pending') setBookingStatus(id, 'cancelled')
    renderWithProviders(<Header variant="tutor" />, { route: '/tutor/profile' })

    expect(await screen.findByText('Aziz Karimov')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Soʻrovlar' })).toBeInTheDocument()
  })

  it('opens the mobile menu; a link navigates and closes it', async () => {
    const user = userEvent.setup()
    const { router } = renderWithProviders(<Header variant="tutor" />, { route: '/tutor/requests' })

    await user.click(screen.getByRole('button', { name: 'Menyuni ochish' }))
    const menu = screen.getByRole('dialog', { name: 'Menyu' })
    expect(within(menu).getByRole('button', { name: 'Chiqish' })).toBeInTheDocument()
    expect(await within(menu).findByRole('link', { name: /3 ta yangi/ })).toBeInTheDocument()
    await user.click(within(menu).getByRole('link', { name: 'Profil' }))

    expect(router.state.location.pathname).toBe('/tutor/profile')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})

describe('Header, admin', () => {
  beforeEach(() => setDevRole('admin'))

  it('shows the admin sections with their counts', async () => {
    renderWithProviders(<Header variant="admin" />, { route: '/admin/tutors' })

    const tutors = await screen.findByRole('link', { name: /^Ustozlar arizalari\s*7 ta ariza$/ })
    expect(tutors).toHaveAttribute('href', '/admin/tutors')
    expect(tutors).toHaveAttribute('aria-current', 'page')
    expect(await screen.findByRole('link', { name: /^Darslar\s*8 ta dars$/ })).toHaveAttribute('href', '/admin/bookings')
    expect(screen.getByRole('link', { name: /TilBron\s*Admin/ })).toHaveAttribute('href', '/admin/tutors')
    expect(screen.getByRole('button', { name: 'Chiqish' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Kirish' })).not.toBeInTheDocument()
  })

  it('still works when the counts fail to load', async () => {
    server.use(
      http.get(`${API_URL}/admin/tutors`, () => HttpResponse.error()),
      http.get(`${API_URL}/bookings`, () => HttpResponse.error()),
    )
    renderWithProviders(<Header variant="admin" />, { route: '/admin/tutors' })

    expect(screen.getByRole('link', { name: 'Ustozlar arizalari' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Darslar' })).toBeInTheDocument()
  })

  it('opens the mobile menu; a link navigates and closes it', async () => {
    const user = userEvent.setup()
    const { router } = renderWithProviders(<Header variant="admin" />, { route: '/admin/tutors' })

    await user.click(screen.getByRole('button', { name: 'Menyuni ochish' }))
    const menu = screen.getByRole('dialog', { name: 'Menyu' })
    expect(within(menu).getByRole('button', { name: 'Chiqish' })).toBeInTheDocument()
    await user.click(within(menu).getByRole('link', { name: /^Darslar/ }))

    expect(router.state.location.pathname).toBe('/admin/bookings')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
