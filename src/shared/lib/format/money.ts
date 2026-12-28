import { i18n } from '@/shared/i18n'

const TIYIN_PER_SOM = 100

function groupThousands(digits: string): string {
  // The brief asks for a plain space between thousands: 150 000.
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
}

/**
 * Formats an amount in tiyin (integer, as the API sends it) for display.
 * 15000000 → "150 000 soʻm". Integer math only, no floating point.
 */
export function formatMoney(tiyin: number): string {
  if (!Number.isSafeInteger(tiyin)) {
    throw new TypeError(`formatMoney expects an integer amount in tiyin, got ${tiyin}`)
  }

  const sign = tiyin < 0 ? '-' : ''
  const abs = Math.abs(tiyin)
  const som = Math.trunc(abs / TIYIN_PER_SOM)
  const rest = abs % TIYIN_PER_SOM

  const amount = groupThousands(String(som)) + (rest > 0 ? `,${String(rest).padStart(2, '0')}` : '')

  return `${sign}${amount} ${i18n.t('format.currency')}`
}
