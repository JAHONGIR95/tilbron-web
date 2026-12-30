import { screen } from '@testing-library/react'
import { expect, it } from 'vitest'

import { renderWithProviders } from '@/shared/lib/test/render'

import { ForbiddenPage } from './ForbiddenPage'

it('explains the 403 and offers two ways out', () => {
  renderWithProviders(<ForbiddenPage />, { route: '/403' })

  expect(screen.getByRole('heading', { level: 1, name: 'Bu sahifaga ruxsatingiz yoʻq' })).toBeInTheDocument()
  expect(screen.getByText('Xato 403')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Bosh sahifaga qaytish' })).toHaveAttribute('href', '/')
  expect(screen.getByRole('link', { name: 'Boshqa akkaunt bilan kirish' })).toHaveAttribute('href', '/login')
})
