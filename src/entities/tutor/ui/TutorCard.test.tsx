import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { renderWithProviders } from '@/shared/lib/test/render'

import type { Tutor } from '../model/types'
import { TutorCard } from './TutorCard'

const tutor: Tutor = {
  id: 1,
  fullName: 'Aziz Karimov',
  subjectId: 1,
  pricePerHourTiyin: 15_000_000,
  bio: 'IELTS 8.0, 5 yillik tajriba',
  isApproved: true,
  createdAt: '2026-12-10T05:00:00.000Z',
}

describe('TutorCard', () => {
  it('shows name, subject, bio and initials', () => {
    renderWithProviders(<TutorCard tutor={tutor} subjectName="Ingliz tili" />)

    expect(screen.getByRole('heading', { level: 2, name: 'Aziz Karimov' })).toBeInTheDocument()
    expect(screen.getByText('Ingliz tili')).toBeInTheDocument()
    expect(screen.getByText('IELTS 8.0, 5 yillik tajriba')).toBeInTheDocument()
    expect(screen.getByText('AK')).toBeInTheDocument()
  })

  it('shows the price from tiyin as "150 000 soʻm" with U+00A0 and ʻ (U+02BB)', () => {
    renderWithProviders(<TutorCard tutor={tutor} subjectName="Ingliz tili" />)

    const price = screen.getByText((_, element) => element?.tagName === 'STRONG')
    expect(price.textContent).toBe('150\u00A0000\u00A0so\u02BBm')
    expect(price.textContent).not.toMatch(/['\u2018\u2019 ]/)
    expect(screen.getByText('/ soat')).toBeInTheDocument()
  })

  it('links to the tutor profile', () => {
    renderWithProviders(<TutorCard tutor={tutor} subjectName="Ingliz tili" />)

    expect(screen.getByRole('link', { name: /Profilni koʻrish/ })).toHaveAttribute('href', '/tutors/1')
  })

  it('has no link when the public profile does not exist yet', () => {
    renderWithProviders(<TutorCard tutor={tutor} subjectName="Ingliz tili" showProfileLink={false} />)

    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })

  it('uses h3 when asked (Home)', () => {
    renderWithProviders(<TutorCard tutor={tutor} subjectName="Ingliz tili" headingLevel={3} />)

    expect(screen.getByRole('heading', { level: 3, name: 'Aziz Karimov' })).toBeInTheDocument()
  })
})
