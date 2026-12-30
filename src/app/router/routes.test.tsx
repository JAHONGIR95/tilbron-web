import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { formatDateTime } from '@/shared/lib'
import { renderWithProviders } from '@/shared/lib/test/render'
import { listFreeSlots } from '@/shared/mocks/db'
import { setDevRole } from '@/shared/mocks/dev-role'

import { routes } from './routes'

const cases: Array<[string, string]> = [
  ['/', 'Oʻzingizga mos ustozni toping'],
  ['/tutors', 'Ustozlar'],
  ['/tutors/1', 'Aziz Karimov'],
  ['/tutors/999', 'Ustoz topilmadi'],
  ['/tutors/1/book?startsAt=2100-01-20T05:00:00.000Z', 'Band qilish'],
  ['/tutors/1/book', 'Aziz Karimov'],
  ['/login', 'Kirish'],
  ['/register', 'Roʻyxatdan oʻtish'],
  ['/bookings', 'Mening band qilishlarim'],
  ['/profile', 'Profil'],
  ['/tutor/requests', 'Kelgan soʻrovlar'],
  ['/tutor/profile', 'Profilni tahrirlash'],
  ['/admin/tutors', 'Ustozlarni tasdiqlash'],
  ['/admin/bookings', 'Darslarni yakunlash'],
  ['/admin/stats', 'Statistika paneli'],
  ['/403', 'Bu sahifaga ruxsatingiz yoʻq'],
  ['/does-not-exist', 'Sahifa topilmadi'],
]

describe('routes', () => {
  it.each(cases)('%s renders "%s"', async (path, title) => {
    renderWithProviders(routes, { route: path })

    expect(await screen.findByRole('heading', { level: 1, name: title })).toBeInTheDocument()
  })

  it('a booked slot is gone from the tutor profile', async () => {
    const user = userEvent.setup()
    const slot = formatDateTime(listFreeSlots(1).at(-1)!.startsAt)
    const { router } = renderWithProviders(routes, { route: '/tutors/1' })

    await user.click(await screen.findByRole('button', { name: slot }))
    await user.click(screen.getByRole('link', { name: 'Band qilish' }))
    await user.click(await screen.findByRole('button', { name: 'Band qilish' }))
    await user.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Band qilish' }))
    await screen.findByRole('heading', { level: 1, name: 'Soʻrov yuborildi' })

    await router.navigate('/tutors/1')
    expect(await screen.findByRole('button', { name: 'Band qilish' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: slot })).not.toBeInTheDocument()
  })

  it('renders the student header when the dev role is student', async () => {
    setDevRole('student')
    renderWithProviders(routes, { route: '/tutors' })

    expect(await screen.findByRole('link', { name: 'Band qilishlarim' })).toHaveAttribute('href', '/bookings')
    expect(screen.queryByRole('link', { name: 'Kirish' })).not.toBeInTheDocument()
  })

  it('renders the guest header on every page', async () => {
    renderWithProviders(routes, { route: '/tutors' })

    const nav = screen.getAllByRole('navigation', { name: 'Asosiy menyu' })[0]
    expect(nav).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ustozlar' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Kirish' })).toHaveAttribute('href', '/login')
    expect(screen.getByRole('link', { name: 'Roʻyxatdan oʻtish' })).toHaveAttribute('href', '/register')
  })
})
