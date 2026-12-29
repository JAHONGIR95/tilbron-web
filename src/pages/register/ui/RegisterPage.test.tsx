import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { renderWithProviders } from '@/shared/lib/test/render'

import { RegisterPage } from './RegisterPage'

describe('RegisterPage', () => {
  it('opens as Oʻquvchi by default', () => {
    renderWithProviders(<RegisterPage />, { route: '/register' })
    expect(screen.getByRole('radio', { name: 'Oʻquvchi' })).toBeChecked()
  })

  it('opens as Ustoz from the "Ustoz boʻlish" link (?role=tutor)', async () => {
    renderWithProviders(<RegisterPage />, { route: '/register?role=tutor' })
    expect(screen.getByRole('radio', { name: 'Ustoz' })).toBeChecked()
    expect(await screen.findByRole('combobox', { name: 'Fan' })).toBeInTheDocument()
  })

  it('ignores an unknown role', () => {
    renderWithProviders(<RegisterPage />, { route: '/register?role=admin' })
    expect(screen.getByRole('radio', { name: 'Oʻquvchi' })).toBeChecked()
  })
})
