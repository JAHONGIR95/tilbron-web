import { i18n } from '@/shared/i18n'

export const APP_TIME_ZONE = 'Asia/Tashkent'

// Only numbers come from Intl; the words come from the locale file, so the
// output does not depend on the ICU data of the browser.
const partsFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: APP_TIME_ZONE,
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

function getTashkentParts(date: Date) {
  const parts = Object.fromEntries(
    partsFormatter.formatToParts(date).map((part) => [part.type, part.value]),
  )
  const year = Number(parts.year)
  const month = Number(parts.month) - 1
  const day = Number(parts.day)
  // Weekday of the local (Tashkent) calendar date.
  const weekday = new Date(Date.UTC(year, month, day)).getUTCDay()

  return { month, day, weekday, hour: parts.hour, minute: parts.minute }
}

/**
 * Formats an ISO UTC string from the API in Tashkent time.
 * "2030-01-20T05:00:00.000Z" → "Yakshanba, 20-yanvar, 10:00".
 */
export function formatDateTime(isoUtc: string): string {
  const date = new Date(isoUtc)
  if (Number.isNaN(date.getTime())) {
    throw new RangeError(`formatDateTime expects an ISO date string, got "${isoUtc}"`)
  }

  const { month, day, weekday, hour, minute } = getTashkentParts(date)
  const weekdays = i18n.t('format.weekdays', { returnObjects: true })
  const months = i18n.t('format.months', { returnObjects: true })

  return i18n.t('format.dateTime', {
    weekday: weekdays[weekday],
    day,
    month: months[month],
    time: `${hour}:${minute}`,
  })
}
