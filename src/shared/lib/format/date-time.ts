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

  return { year, month, day, weekday, hour: parts.hour, minute: parts.minute }
}

function parseIso(isoUtc: string, fnName: string): Date {
  const date = new Date(isoUtc)
  if (Number.isNaN(date.getTime())) {
    throw new RangeError(`${fnName} expects an ISO date string, got "${isoUtc}"`)
  }
  return date
}

function formatDayLabel(weekday: number, day: number, month: number): string {
  const weekdays = i18n.t('format.weekdays', { returnObjects: true })
  const months = i18n.t('format.months', { returnObjects: true })
  return i18n.t('format.date', { weekday: weekdays[weekday], day, month: months[month] })
}

/**
 * Formats an ISO UTC string from the API in Tashkent time.
 * "2030-01-20T05:00:00.000Z" → "Yakshanba, 20-yanvar, 10:00".
 */
export function formatDateTime(isoUtc: string): string {
  const { month, day, weekday, hour, minute } = getTashkentParts(parseIso(isoUtc, 'formatDateTime'))

  return i18n.t('format.dateTime', {
    date: formatDayLabel(weekday, day, month),
    time: `${hour}:${minute}`,
  })
}

/** Without the weekday, for secondary dates: "2026-12-25T09:20:00.000Z" → "25-dekabr, 14:20". */
export function formatShortDateTime(isoUtc: string): string {
  const { month, day, hour, minute } = getTashkentParts(parseIso(isoUtc, 'formatShortDateTime'))
  const months = i18n.t('format.months', { returnObjects: true })

  return i18n.t('format.dateTime', {
    date: i18n.t('format.shortDate', { day, month: months[month] }),
    time: `${hour}:${minute}`,
  })
}

/** Day only, in Tashkent: "2030-01-20T05:00:00.000Z" → "Yakshanba, 20-yanvar". */
export function formatDate(isoUtc: string): string {
  const { month, day, weekday } = getTashkentParts(parseIso(isoUtc, 'formatDate'))
  return formatDayLabel(weekday, day, month)
}

/** Time only, in Tashkent: "2030-01-20T05:00:00.000Z" → "10:00". */
export function formatTime(isoUtc: string): string {
  const { hour, minute } = getTashkentParts(parseIso(isoUtc, 'formatTime'))
  return `${hour}:${minute}`
}

/** Calendar date in Tashkent as "YYYY-MM-DD", for grouping by day. */
export function getTashkentDateKey(isoUtc: string): string {
  const { year, month, day } = getTashkentParts(parseIso(isoUtc, 'getTashkentDateKey'))
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}
