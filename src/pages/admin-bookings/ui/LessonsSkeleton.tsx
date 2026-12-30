import { Card } from '@/shared/ui/card'
import { Skeleton } from '@/shared/ui/skeleton'

const ROWS = [0, 1, 2, 3, 4]
const CARDS = [0, 1, 2]

/** Shape of the list: table rows on desktop, cards below it. */
export function LessonsSkeleton({ asTable }: { asTable: boolean }) {
  if (asTable) {
    return (
      <Card aria-hidden className="gap-0 overflow-hidden py-0 sm:gap-0 sm:py-0">
        <div className="h-10 bg-muted" />
        {ROWS.map((row) => (
          <div
            key={row}
            className="grid grid-cols-[16fr_16fr_12fr_17fr_12fr_13fr_14fr] items-center gap-8 border-t border-border px-4 py-3"
          >
            <Skeleton className="h-3.5 w-3/4 rounded-sm" />
            <Skeleton className="h-3.5 w-2/3 rounded-sm" />
            <Skeleton className="h-3.5 w-2/3 rounded-sm" />
            <Skeleton className="h-3.5 w-5/6 rounded-sm" />
            <Skeleton className="h-3.5 w-3/4 rounded-sm" />
            <Skeleton className="h-6 rounded-sm" />
            <Skeleton className="h-9 w-24 justify-self-end" />
          </div>
        ))}
      </Card>
    )
  }

  return (
    <div aria-hidden className="grid gap-3 md:grid-cols-2 md:gap-4">
      {CARDS.map((card) => (
        <Card key={card} className="gap-3 p-5 sm:gap-3 sm:p-5">
          <div className="flex justify-between gap-3">
            <Skeleton className="h-4.5 w-1/2 rounded-sm" />
            <Skeleton className="h-6 w-24 rounded-sm" />
          </div>
          <Skeleton className="h-3 w-3/5 rounded-sm" />
          <Skeleton className="mt-2 h-3 rounded-sm" />
          <Skeleton className="h-3 rounded-sm" />
          <Skeleton className="mt-1 h-11" />
        </Card>
      ))}
    </div>
  )
}
