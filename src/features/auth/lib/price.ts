/** Hourly price limits, in whole soʻm. */
export const PRICE_MIN_SOM = 10_000
export const PRICE_MAX_SOM = 2_000_000

// One digit more than the max, so a too-large price can be typed and get its error.
const PRICE_MAX_DIGITS = String(PRICE_MAX_SOM).length + 1

/** Keeps only digits (whole soʻm), without leading zeros. */
export function toPriceDigits(raw: string): string {
  return raw.replace(/\D/g, '').replace(/^0+(?=\d)/, '').slice(0, PRICE_MAX_DIGITS)
}

/** "150000" → "150 000" for the input (ordinary spaces; display elsewhere uses formatMoney). */
export function formatPriceDigits(digits: string): string {
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
}
