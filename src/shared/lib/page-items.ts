export type PageItem = number | 'ellipsis'

/**
 * Page numbers to show: first, last, the current page with its neighbours,
 * and an ellipsis for each gap. Up to 7 pages are all shown.
 * (1, 7) → [1, 2, 3, 'ellipsis', 7]
 */
export function getPageItems(current: number, total: number): PageItem[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)

  const pages = new Set([1, total, current - 1, current, current + 1])
  if (current <= 3) [2, 3, 4].forEach((p) => pages.add(p))
  if (current >= total - 2) [total - 1, total - 2, total - 3].forEach((p) => pages.add(p))

  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b)
  const items: PageItem[] = []
  sorted.forEach((page, index) => {
    const previous = sorted[index - 1]
    if (previous !== undefined && page - previous === 2) items.push(page - 1)
    else if (previous !== undefined && page - previous > 2) items.push('ellipsis')
    items.push(page)
  })
  return items
}
