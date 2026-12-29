/** Digits after +998: operator code (2) and number (7). */
export const PHONE_DIGITS = 9
export const UZ_PHONE_PREFIX = '+998'

const COUNTRY_CODE = '998'

/**
 * Keeps only the national digits of what the user typed or pasted, at most 9.
 * A pasted full number ("+998 90 123 45 67", "998901234567") loses its 998.
 */
export function toPhoneDigits(raw: string): string {
  let digits = raw.replace(/\D/g, '')
  if (digits.length >= COUNTRY_CODE.length + PHONE_DIGITS && digits.startsWith(COUNTRY_CODE)) {
    digits = digits.slice(COUNTRY_CODE.length)
  }
  return digits.slice(0, PHONE_DIGITS)
}

/** "901234567" → "90 123 45 67"; works on partial input ("9012" → "90 12"). */
export function formatPhoneDigits(digits: string): string {
  const groups = [digits.slice(0, 2), digits.slice(2, 5), digits.slice(5, 7), digits.slice(7, 9)]
  return groups.filter(Boolean).join(' ')
}

/** "901234567" → "+998901234567", the shape the API expects. */
export function toApiPhone(digits: string): string {
  return `${UZ_PHONE_PREFIX}${digits}`
}
