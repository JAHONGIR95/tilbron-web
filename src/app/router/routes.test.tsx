import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'

import { API_URL } from '@/shared/api'
import { formatDateTime } from '@/shared/lib'
import { renderWithProviders } from '@/shared/lib/test/render'
import { getMyTutor, listFreeSlots, listMyBookings, setBookingStatus } from '@/shared/mocks/db'
import { setDevRole } from '@/shared/mocks/dev-role'
import { server } from '@/shared/mocks/server'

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

  it('renders the tutor header when the dev role is tutor', async () => {
    setDevRole('tutor')
    renderWithProviders(routes, { route: '/tutor/profile' })

    expect(await screen.findByRole('link', { name: /^Soʻrovlar/ })).toHaveAttribute('href', '/tutor/requests')
    expect(screen.queryByRole('link', { name: 'Kirish' })).not.toBeInTheDocument()
  })

  it('opening the tutor pages asks again, although the header has the data cached', async () => {
    setDevRole('tutor')
    const { router } = renderWithProviders(routes, { route: '/tutors' })
    expect(await screen.findByRole('link', { name: /3 ta yangi/ })).toBeInTheDocument()

    // Meanwhile a student cancels a request and the approval is taken back.
    setBookingStatus(listMyBookings('tutor').find((b) => b.status === 'pending')!.id, 'cancelled')
    server.use(
      http.get(`${API_URL}/tutors/me`, () => HttpResponse.json({ ...getMyTutor(), isApproved: false })),
    )

    await act(() => router.navigate('/tutor/requests'))
    expect(await screen.findByRole('link', { name: /2 ta yangi/ })).toBeInTheDocument()
    await act(() => router.navigate('/tutor/profile'))
    expect(await screen.findByText('Profilingiz hali tasdiqlanmagan')).toBeInTheDocument()
  })

  it('an approved tutor appears in the already visited catalog, and the header count follows', async () => {
    setDevRole('admin')
    const user = userEvent.setup()
    const { router } = renderWithProviders(routes, { route: '/tutors?subjectId=2' })
    expect(await screen.findByText('3 ta ustoz topildi')).toBeInTheDocument()
    expect(await screen.findByRole('link', { name: /7 ta ariza/ })).toBeInTheDocument()

    await act(() => router.navigate('/admin/tutors'))
    await user.click(await screen.findByRole('button', { name: 'Tasdiqlash: Sherzod Aliyev' }))
    await user.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Tasdiqlash' }))
    expect(await screen.findByRole('link', { name: /6 ta ariza/ })).toBeInTheDocument()

    await act(() => router.navigate('/tutors?subjectId=2'))
    expect(await screen.findByText('4 ta ustoz topildi')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Sherzod Aliyev' })).toBeInTheDocument()
  })

  it('a new tutor price shows up on the already visited public profile', async () => {
    setDevRole('tutor')
    const user = userEvent.setup()
    const { router } = renderWithProviders(routes, { route: '/tutors/1' })
    expect(await screen.findByText(/^150\s000\ssoʻm$/)).toBeInTheDocument()

    await act(() => router.navigate('/tutor/profile'))
    const price = await screen.findByLabelText('Soatlik narx')
    await user.clear(price)
    await user.type(price, '175000')
    await user.click(screen.getByRole('button', { name: 'Saqlash' }))
    // No Toaster in this tree: wait for the saved price in the mock instead.
    await waitFor(() => expect(getMyTutor().pricePerHourTiyin).toBe(17_500_000))

    await act(() => router.navigate('/tutors/1'))
    expect(await screen.findByText(/^175\s000\ssoʻm$/)).toBeInTheDocument()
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
