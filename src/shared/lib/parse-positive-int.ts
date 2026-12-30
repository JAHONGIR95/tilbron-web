/** Reads a positive integer from a URL (path or query); undefined when it is anything else. */
export function parsePositiveInt(raw: string | null | undefined): number | undefined {
  if (!raw || !/^\d+$/.test(raw)) return undefined
  const number = Number(raw)
  return Number.isSafeInteger(number) && number > 0 ? number : undefined
}
