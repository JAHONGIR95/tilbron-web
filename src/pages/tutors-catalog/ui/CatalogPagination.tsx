import { useTranslation } from 'react-i18next'
import { Link, useSearchParams } from 'react-router'
import { ChevronLeft, ChevronRight } from 'lucide-react'

import { FILTER_PARAMS } from '@/features/tutor-filters'
import { Button } from '@/shared/ui/button'
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/shared/ui/pagination'

import { getPageItems } from '../lib/page-items'

type CatalogPaginationProps = {
  page: number
  totalPages: number
}

/** Page links keep the current filters; page 1 has no ?page= at all. */
export function CatalogPagination({ page, totalPages }: CatalogPaginationProps) {
  const { t } = useTranslation()
  const [searchParams] = useSearchParams()

  const searchFor = (target: number) => {
    const next = new URLSearchParams(searchParams)
    if (target === 1) next.delete(FILTER_PARAMS.page)
    else next.set(FILTER_PARAMS.page, String(target))
    const query = next.toString()
    return query ? `?${query}` : ''
  }

  const previousLabel = t('pagination.previous')
  const nextLabel = t('pagination.next')

  return (
    <Pagination aria-label={t('pagination.label')}>
      <PaginationContent>
        <PaginationItem>
          {page > 1 ? (
            <PaginationPrevious asChild label={previousLabel}>
              <Link to={{ search: searchFor(page - 1) }}>
                <ChevronLeft aria-hidden />
                <span className="hidden md:inline">{previousLabel}</span>
              </Link>
            </PaginationPrevious>
          ) : (
            <Button type="button" variant="ghost" disabled aria-label={previousLabel}>
              <ChevronLeft aria-hidden />
              <span className="hidden md:inline">{previousLabel}</span>
            </Button>
          )}
        </PaginationItem>

        {getPageItems(page, totalPages).map((item, index) => (
          <PaginationItem key={item === 'ellipsis' ? `e${index}` : item} className="hidden md:list-item">
            {item === 'ellipsis' ? (
              <PaginationEllipsis />
            ) : (
              <PaginationLink asChild isActive={item === page}>
                <Link to={{ search: searchFor(item) }} aria-label={t('pagination.page', { page: item })}>
                  {item}
                </Link>
              </PaginationLink>
            )}
          </PaginationItem>
        ))}
        <PaginationItem className="px-3 text-sm text-muted-foreground tabular-nums md:hidden">
          {t('pagination.pageOf', { page, total: totalPages })}
        </PaginationItem>

        <PaginationItem>
          {page < totalPages ? (
            <PaginationNext asChild label={nextLabel}>
              <Link to={{ search: searchFor(page + 1) }}>
                <span className="hidden md:inline">{nextLabel}</span>
                <ChevronRight aria-hidden />
              </Link>
            </PaginationNext>
          ) : (
            <Button type="button" variant="ghost" disabled aria-label={nextLabel}>
              <span className="hidden md:inline">{nextLabel}</span>
              <ChevronRight aria-hidden />
            </Button>
          )}
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}
