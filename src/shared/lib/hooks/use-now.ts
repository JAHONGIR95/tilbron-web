import { useEffect, useState } from 'react'

const MINUTE_MS = 60_000

/** Current time in ms, read again every minute, for rules like "the lesson has ended". */
export function useNow(intervalMs: number = MINUTE_MS): number {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs)
    return () => clearInterval(id)
  }, [intervalMs])

  return now
}
