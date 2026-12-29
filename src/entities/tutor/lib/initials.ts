/** "Aziz Karimov" → "AK". Uses the first letters of the first two words. */
export function getInitials(fullName: string): string {
  return fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toLocaleUpperCase('uz'))
    .join('')
}
