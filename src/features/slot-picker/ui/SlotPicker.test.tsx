import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'

import { SlotPicker } from './SlotPicker'

const slots = [{ startsAt: '2030-01-20T05:00:00.000Z' }, { startsAt: '2030-01-20T06:00:00.000Z' }]

function Harness() {
  const [value, setValue] = useState<string | null>(null)
  return <SlotPicker slots={slots} value={value} onChange={setValue} />
}

describe('SlotPicker', () => {
  it('shows times under the day heading and highlights the selected slot', async () => {
    const user = userEvent.setup()
    render(<Harness />)

    expect(screen.getByRole('group', { name: 'Yakshanba, 20-yanvar' })).toBeInTheDocument()
    const ten = screen.getByRole('button', { name: 'Yakshanba, 20-yanvar, 10:00' })
    const eleven = screen.getByRole('button', { name: 'Yakshanba, 20-yanvar, 11:00' })
    expect(ten).toHaveTextContent('10:00')
    expect(ten).toHaveAttribute('aria-pressed', 'false')

    await user.click(ten)
    expect(ten).toHaveAttribute('aria-pressed', 'true')
    expect(ten).toHaveClass('bg-primary')
    expect(eleven).toHaveAttribute('aria-pressed', 'false')

    await user.click(eleven)
    expect(ten).toHaveAttribute('aria-pressed', 'false')
    expect(eleven).toHaveAttribute('aria-pressed', 'true')

    await user.click(eleven)
    expect(eleven).toHaveAttribute('aria-pressed', 'false')
  })
})
