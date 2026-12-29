import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useLocation } from 'react-router'
import { describe, expect, it } from 'vitest'

import type { Subject } from '@/entities/subject'
import { renderWithProviders } from '@/shared/lib/test/render'

import { useTutorFilters } from '../model/use-tutor-filters'
import { TutorFilters } from './TutorFilters'

const subjects: Subject[] = [
  { id: 1, name: 'Ingliz tili' },
  { id: 3, name: 'Fizika' },
]

function Harness() {
  const { filters, setFilters, clearFilters } = useTutorFilters()
  const location = useLocation()
  return (
    <>
      <TutorFilters value={filters} subjects={subjects} onChange={setFilters} onClear={clearFilters} />
      <output data-testid="search">{location.search}</output>
    </>
  )
}

const search = () => screen.getByTestId('search').textContent

describe('TutorFilters → URL', () => {
  it('writes the subject and the price in soʻm to the URL and resets the page', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Harness />, { route: '/tutors?page=3' })

    await user.click(screen.getByRole('combobox', { name: 'Fan' }))
    await user.click(await screen.findByRole('option', { name: 'Fizika' }))
    expect(search()).toBe('?subjectId=3')

    await user.click(screen.getByRole('combobox', { name: 'Maksimal narx' }))
    await user.click(await screen.findByRole('option', { name: '80\u00A0000\u00A0soʻmgacha' }))
    expect(search()).toBe('?subjectId=3&maxPrice=80000')
  })

  it('restores the filters from a shared link', () => {
    renderWithProviders(<Harness />, { route: '/tutors?subjectId=1&maxPrice=150000' })

    expect(screen.getByRole('combobox', { name: 'Fan' })).toHaveTextContent('Ingliz tili')
    // textContent, not toHaveTextContent: that one normalises U+00A0 to a space.
    expect(screen.getByRole('combobox', { name: 'Maksimal narx' }).textContent).toBe('150\u00A0000\u00A0soʻmgacha')
  })

  it('clears the filters', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Harness />, { route: '/tutors?subjectId=1&maxPrice=150000&page=2' })

    await user.click(screen.getByRole('button', { name: 'Filtrlarni tozalash' }))
    expect(search()).toBe('')
    expect(screen.queryByRole('button', { name: 'Filtrlarni tozalash' })).not.toBeInTheDocument()
  })
})
