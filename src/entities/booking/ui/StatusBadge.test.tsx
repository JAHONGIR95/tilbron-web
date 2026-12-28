import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { type BookingStatus } from '../model/types'
import { StatusBadge } from './StatusBadge'

const cases: Array<[BookingStatus, string, string]> = [
  ['pending', 'Kutilmoqda', 'bg-status-pending'],
  ['confirmed', 'Tasdiqlangan', 'bg-status-confirmed'],
  ['completed', 'Oʻtkazildi', 'bg-status-completed'],
  ['cancelled', 'Bekor qilingan', 'bg-status-cancelled'],
]

describe('StatusBadge', () => {
  it.each(cases)('shows %s as text, color and dot', (status, text, bgClass) => {
    render(<StatusBadge status={status} />)

    const badge = screen.getByText(text)
    expect(badge).toHaveClass(bgClass, `text-status-${status}-foreground`)
    expect(badge).toHaveAttribute('data-status', status)

    const dot = badge.querySelector('[aria-hidden]')
    expect(dot).toHaveClass('rounded-full', 'bg-current')
  })
})
