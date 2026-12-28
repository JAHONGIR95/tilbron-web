import { describe, expect, it } from 'vitest'

import { formatPhone } from './phone'

describe('formatPhone', () => {
  it.each([
    ['+998901234567', '+998 90 123 45 67'],
    ['998901234567', '+998 90 123 45 67'],
    ['901234567', '+998 90 123 45 67'],
    ['+998 90 123 45 67', '+998 90 123 45 67'],
    ['+998 (90) 123-45-67', '+998 90 123 45 67'],
  ])('formats %s', (input, expected) => {
    expect(formatPhone(input)).toBe(expected)
  })

  it.each(['', '12345', '+7 912 345 67 89', '+901234567', 'abc'])(
    'returns %j unchanged when it is not an Uzbek number',
    (input) => {
      expect(formatPhone(input)).toBe(input)
    },
  )
})
