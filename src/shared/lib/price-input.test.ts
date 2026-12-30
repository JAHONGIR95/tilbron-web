import { describe, expect, it } from 'vitest'

import { reformatDigits } from './digits-input'
import { formatPriceDigits, toPriceDigits } from './price-input'

describe('price input', () => {
  it('keeps digits without leading zeros', () => {
    expect(toPriceDigits('0150 000 soʻm')).toBe('150000')
    expect(toPriceDigits('0')).toBe('0')
  })

  it('caps the length one digit above the max, so a too-high price can still be typed', () => {
    expect(toPriceDigits('123456789')).toBe('12345678')
  })

  it('groups thousands', () => {
    expect(formatPriceDigits('150000')).toBe('150 000')
    expect(formatPriceDigits('2000000')).toBe('2 000 000')
    expect(formatPriceDigits('999')).toBe('999')
  })

  it('Backspace on the space removes the digit before it', () => {
    const result = reformatDigits('150000', 3, toPriceDigits, formatPriceDigits, {
      previousDigits: '150000',
      inputType: 'deleteContentBackward',
    })
    expect(result).toEqual({ digits: '15000', display: '15 000', caret: 2 })
  })

  it('puts the caret at the end when typing at the end', () => {
    const result = reformatDigits('15000', 5, toPriceDigits, formatPriceDigits)
    expect(result).toEqual({ digits: '15000', display: '15 000', caret: 6 })
  })
})
