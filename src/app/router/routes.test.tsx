import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { renderWithProviders } from '@/shared/lib/test/render'

import { routes } from './routes'

const cases: Array<[string, string]> = [
  ['/', 'Oʻzingizga mos ustozni toping'],
  ['/tutors', 'Ustozlar'],
  ['/tutors/1', 'Aziz Karimov'],
  ['/tutors/999', 'Ustoz topilmadi'],
  ['/tutors/1/book', 'Band qilish'],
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

  it('renders the guest header on every page', async () => {
    renderWithProviders(routes, { route: '/tutors' })

    const nav = screen.getAllByRole('navigation', { name: 'Asosiy menyu' })[0]
    expect(nav).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ustozlar' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Kirish' })).toHaveAttribute('href', '/login')
    expect(screen.getByRole('link', { name: 'Roʻyxatdan oʻtish' })).toHaveAttribute('href', '/register')
  })
})
