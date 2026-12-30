import { z } from 'zod'

const isoUtc = z.iso.datetime()

/** ?startsAt= as a UTC ISO string in the future; undefined when missing, malformed or past. */
export function parseStartsAt(raw: string | null, now: number = Date.now()): string | undefined {
  const { data } = isoUtc.safeParse(raw)
  return data && Date.parse(data) > now ? data : undefined
}
