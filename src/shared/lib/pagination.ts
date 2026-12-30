/** Page of a list, as every paginated endpoint returns it (docs/TILBRON_BRIEF.md §5). */
export type Paginated<T> = {
  items: T[]
  total: number
  page: number
  limit: number
}
