// GET /tutors/:id/slots → [{ startsAt }]: free one-hour slots for the next 7
// days, whole hours 09:00–19:00 in Tashkent (UTC+5, no DST), sent as UTC ISO.
const TASHKENT_OFFSET_HOURS = 5
const DAYS_AHEAD = 7
const FIRST_HOUR = 9
const LAST_HOUR = 19

// Small deterministic hash so each tutor keeps the same pattern between reloads.
function isFree(tutorId: number, dayIndex: number, hour: number): boolean {
  const seed = (tutorId * 31 + dayIndex * 17 + hour * 7) % 11
  return seed < 3
}

export function generateSlots(tutorId: number, now: Date = new Date()): Array<{ startsAt: string }> {
  // Today's calendar date in Tashkent.
  const tashkentNow = new Date(now.getTime() + TASHKENT_OFFSET_HOURS * 3_600_000)
  const year = tashkentNow.getUTCFullYear()
  const month = tashkentNow.getUTCMonth()
  const day = tashkentNow.getUTCDate()

  const slots: Array<{ startsAt: string }> = []
  for (let dayIndex = 0; dayIndex < DAYS_AHEAD; dayIndex += 1) {
    // Every tutor has one day off a week.
    if ((tutorId + dayIndex) % 7 === 3) continue
    for (let hour = FIRST_HOUR; hour <= LAST_HOUR; hour += 1) {
      if (!isFree(tutorId, dayIndex, hour)) continue
      const startsAt = new Date(Date.UTC(year, month, day + dayIndex, hour - TASHKENT_OFFSET_HOURS))
      if (startsAt.getTime() > now.getTime()) slots.push({ startsAt: startsAt.toISOString() })
    }
  }
  return slots
}
