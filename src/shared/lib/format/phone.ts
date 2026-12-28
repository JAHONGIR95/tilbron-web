const UZ_COUNTRY_CODE = '998'
const NATIONAL_LENGTH = 9

/**
 * Formats an Uzbek phone number: "+998901234567" → "+998 90 123 45 67".
 * Accepts the number with or without +998 and with spaces, dashes or brackets.
 * Anything that is not an Uzbek number is returned unchanged.
 */
export function formatPhone(raw: string): string {
  const digits = raw.replace(/[\s()-]/g, '').replace(/^\+/, '')
  if (!/^\d+$/.test(digits)) return raw

  let national: string
  if (digits.length === UZ_COUNTRY_CODE.length + NATIONAL_LENGTH && digits.startsWith(UZ_COUNTRY_CODE)) {
    national = digits.slice(UZ_COUNTRY_CODE.length)
  } else if (digits.length === NATIONAL_LENGTH && !raw.trim().startsWith('+')) {
    national = digits
  } else {
    return raw
  }

  const operator = national.slice(0, 2)
  const a = national.slice(2, 5)
  const b = national.slice(5, 7)
  const c = national.slice(7, 9)

  return `+${UZ_COUNTRY_CODE} ${operator} ${a} ${b} ${c}`
}
