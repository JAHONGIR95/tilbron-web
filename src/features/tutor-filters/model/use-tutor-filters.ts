import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router'

import { applyFilters, parseFilters, parsePage, type TutorFilters } from './filters'

/** Catalog filters and page, stored in the URL query string. */
export function useTutorFilters() {
  const [searchParams, setSearchParams] = useSearchParams()

  const filters = useMemo(() => parseFilters(searchParams), [searchParams])
  const page = parsePage(searchParams)

  const setFilters = useCallback(
    (patch: Partial<TutorFilters>) => {
      setSearchParams((current) => applyFilters(current, { ...parseFilters(current), ...patch }), {
        // Stay where the filters are; only pagination scrolls to the top.
        preventScrollReset: true,
      })
    },
    [setSearchParams],
  )

  const clearFilters = useCallback(() => {
    setSearchParams((current) => applyFilters(current, {}), { preventScrollReset: true })
  }, [setSearchParams])

  return { filters, page, setFilters, clearFilters }
}
