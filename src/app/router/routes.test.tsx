import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'

import { routes } from './routes'

const cases: Array<[string, string]> = [
  ['/', 'Bosh sahifa'],
  ['/tutors', 'Ustozlar katalogi'],
  ['/tutors/1', 'Ustoz profili'],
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
    const router = createMemoryRouter(routes, { initialEntries: [path] })
    render(<RouterProvider router={router} />)

    expect(await screen.findByRole('heading', { level: 1, name: title })).toBeInTheDocument()
  })
})
