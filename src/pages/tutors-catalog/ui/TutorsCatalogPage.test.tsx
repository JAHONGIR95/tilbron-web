import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'

import { API_URL } from '@/shared/api'
import { server } from '@/shared/mocks/server'
import { renderWithProviders } from '@/shared/lib/test/render'

import { TutorsCatalogPage } from './TutorsCatalogPage'

const renderCatalog = (route = '/tutors') => renderWithProviders(<TutorsCatalogPage />, { route })

describe('TutorsCatalogPage', () => {
  it('shows skeletons, then 12 tutors with the count and pagination', async () => {
    renderCatalog()

    expect(screen.getByLabelText('Ustozlar yuklanmoqda')).toHaveAttribute('aria-busy', 'true')

    expect(await screen.findByText('16 ta ustoz topildi')).toBeInTheDocument()
    expect(screen.queryByLabelText('Ustozlar yuklanmoqda')).not.toBeInTheDocument()
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(12)
    expect(screen.getByRole('heading', { name: 'Aziz Karimov' })).toBeInTheDocument()

    const pagination = screen.getByRole('navigation', { name: 'Sahifalar' })
    expect(within(pagination).getByRole('link', { name: '2-sahifa' })).toHaveAttribute('href', '/tutors?page=2')
  })

  it('sends the price filter in tiyin', async () => {
    let requested: URLSearchParams | undefined
    server.use(
      http.get(`${API_URL}/tutors`, ({ request }) => {
        requested = new URL(request.url).searchParams
        return HttpResponse.json({ items: [], total: 0, page: 1, limit: 12 })
      }),
    )
    renderCatalog('/tutors?maxPrice=80000&subjectId=3')

    const emptyTitle = await screen.findByRole('heading', { name: 'Ustoz topilmadi' })
    expect(requested?.get('maxPrice')).toBe('8000000')
    expect(requested?.get('subjectId')).toBe('3')
    expect(requested?.get('limit')).toBe('12')
    const empty = emptyTitle.closest('[data-slot="empty"]') as HTMLElement
    expect(within(empty).getByRole('button', { name: 'Filtrlarni tozalash' })).toBeInTheDocument()
  })

  it('shows an error with retry, and loads the tutors after retrying', async () => {
    server.use(
      http.get(
        `${API_URL}/tutors`,
        () =>
          HttpResponse.json(
            { message: 'Serverda kutilmagan xatolik', error: 'Internal Server Error', statusCode: 500 },
            { status: 500 },
          ),
        { once: true },
      ),
    )
    const user = userEvent.setup()
    renderCatalog()

    const alert = await screen.findByRole('alert')
    expect(within(alert).getByRole('heading', { name: 'Ustozlarni yuklab boʻlmadi' })).toBeInTheDocument()

    await user.click(within(alert).getByRole('button', { name: 'Qayta urinish' }))

    expect(await screen.findByText('16 ta ustoz topildi')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})

describe('TutorsCatalogPage when subjects fail', () => {
  it('shows the error state and retries the subjects request', async () => {
    server.use(
      http.get(
        `${API_URL}/subjects`,
        () =>
          HttpResponse.json(
            { message: 'Serverda kutilmagan xatolik', error: 'Internal Server Error', statusCode: 500 },
            { status: 500 },
          ),
        { once: true },
      ),
    )
    const user = userEvent.setup()
    renderCatalog()

    const alert = await screen.findByRole('alert')
    await user.click(within(alert).getByRole('button', { name: 'Qayta urinish' }))

    // Subject names come back with the retried request (badge on the first card).
    expect((await screen.findAllByText('Ingliz tili')).length).toBeGreaterThan(0)
    expect(screen.getByText('16 ta ustoz topildi')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
