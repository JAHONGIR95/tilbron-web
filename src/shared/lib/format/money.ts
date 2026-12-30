import { i18n } from '@/shared/i18n'

const TIYIN_PER_SOM = 100
// Non-breaking space (U+00A0): "150 000 soʻm" never wraps across lines.
const NBSP = '\u00A0'

function groupThousands(digits: string): string {
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP)
}

/**
 * soʻm → tiyin, integer only. The only soʻm → tiyin conversion in the app:
 * use it when sending an amount the user typed in soʻm to the API, or to pass
 * a soʻm amount to formatMoney.
 */
export function somToTiyin(som: number): number {
  if (!Number.isSafeInteger(som)) {
    throw new TypeError(`somToTiyin expects a whole number of soʻm, got ${som}`)
  }
  return som * TIYIN_PER_SOM
}

/** tiyin → whole soʻm (a rest below 1 soʻm is dropped), to prefill an input in soʻm. Display uses formatMoney. */
export function tiyinToSom(tiyin: number): number {
  if (!Number.isSafeInteger(tiyin)) {
    throw new TypeError(`tiyinToSom expects an integer amount in tiyin, got ${tiyin}`)
  }
  return Math.trunc(tiyin / TIYIN_PER_SOM)
}

/**
 * Formats an amount in tiyin (integer, as the API sends it) for display.
 * 15000000 → "150 000 soʻm", with U+00A0 between thousands and before the
 * currency. Integer math only, no floating point.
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

  return `${sign}${amount}${NBSP}${i18n.t('format.currency')}`
}
