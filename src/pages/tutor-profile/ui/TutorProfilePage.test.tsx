import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'

import { API_URL } from '@/shared/api'
import { server } from '@/shared/mocks/server'
import { renderWithProviders } from '@/shared/lib/test/render'

import { TutorProfilePage } from './TutorProfilePage'

const renderProfile = (id: string) =>
  renderWithProviders(<TutorProfilePage />, { route: `/tutors/${id}`, path: '/tutors/:tutorId' })

describe('TutorProfilePage', () => {
  it('enables "Band qilish" only after a slot is picked, linking with the slot', async () => {
    server.use(
      http.get(`${API_URL}/tutors/:id/slots`, () =>
        HttpResponse.json([{ startsAt: '2030-01-20T05:00:00.000Z' }]),
      ),
    )
    const user = userEvent.setup()
    renderProfile('1')

    expect(await screen.findByRole('heading', { level: 1, name: 'Aziz Karimov' })).toBeInTheDocument()
    expect(await screen.findByRole('button', { name: 'Band qilish' })).toBeDisabled()

    await user.click(screen.getByRole('button', { name: 'Yakshanba, 20-yanvar, 10:00' }))

    expect(screen.getByRole('link', { name: 'Band qilish' })).toHaveAttribute(
      'href',
      '/tutors/1/book?startsAt=2030-01-20T05%3A00%3A00.000Z',
    )
  })

  it('shows the not-found state when the API answers 404', async () => {
    renderProfile('999')

    expect(await screen.findByRole('heading', { level: 1, name: 'Ustoz topilmadi' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ustozlarni koʻrish' })).toHaveAttribute('href', '/tutors')
  })

  it('shows the empty slots state', async () => {
    renderProfile('15')

    expect(await screen.findByRole('heading', { name: 'Boʻsh vaqtlar yoʻq' })).toBeInTheDocument()
  })
})
