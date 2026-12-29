import { describe, expect, it } from 'vitest'

import { reformatDigits } from './digits-input'
import { formatPhoneDigits, toApiPhone, toPhoneDigits } from './phone'
import { formatPriceDigits, toPriceDigits } from './price'

describe('phone input', () => {
  it('keeps only digits, at most 9', () => {
    expect(toPhoneDigits('90 12a3-45(67)')).toBe('901234567')
    expect(toPhoneDigits('9012345678')).toBe('901234567')
  })

  it('drops the country code of a pasted full number', () => {
    expect(toPhoneDigits('+998 90 123 45 67')).toBe('901234567')
    expect(toPhoneDigits('998901234567')).toBe('901234567')
  })

  it('keeps a national number that starts with 99 8', () => {
    expect(toPhoneDigits('998123456')).toBe('998123456')
  })

  it('groups as 90 123 45 67, also while typing', () => {
    expect(formatPhoneDigits('901234567')).toBe('90 123 45 67')
    expect(formatPhoneDigits('9012')).toBe('90 12')
    expect(formatPhoneDigits('')).toBe('')
  })

  it('builds the API value', () => {
    expect(toApiPhone('901234567')).toBe('+998901234567')
  })
})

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
})

describe('reformatDigits', () => {
  it('keeps the caret after the same digit when editing in the middle', () => {
    // "90 123 45 67" → user types "8" after "90 1": raw "90 1823 45 67", caret 5
    const result = reformatDigits('90 1823 45 67', 5, toPhoneDigits, formatPhoneDigits)
    expect(result.digits).toBe('901823456')
    expect(result.display).toBe('90 182 34 56')
    expect(result.display.slice(0, result.caret)).toBe('90 18')
  })

  it('Backspace right after a space removes the digit before it', () => {
    // "90 |123 45 67" + Backspace → the browser removes only the space.
    const result = reformatDigits('90123 45 67', 2, toPhoneDigits, formatPhoneDigits, {
      previousDigits: '901234567',
      inputType: 'deleteContentBackward',
    })
    expect(result.digits).toBe('91234567')
    expect(result.display.slice(0, result.caret)).toBe('9')
  })

  it('Delete right before a space removes the digit after it', () => {
    // "90| 123 45 67" + Delete → the browser removes only the space.
    const result = reformatDigits('90123 45 67', 2, toPhoneDigits, formatPhoneDigits, {
      previousDigits: '901234567',
      inputType: 'deleteContentForward',
    })
    expect(result.digits).toBe('90234567')
    expect(result.display.slice(0, result.caret)).toBe('90')
  })

  it('works the same in the price field', () => {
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
