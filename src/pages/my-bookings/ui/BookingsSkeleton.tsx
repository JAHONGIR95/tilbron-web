import { Card } from '@/shared/ui/card'
import { Skeleton } from '@/shared/ui/skeleton'

const ROWS = [0, 1, 2]

/** Shape of one section: a heading and three cards, or three table rows on desktop. */
export function BookingsSkeleton({ asTable }: { asTable: boolean }) {
  return (
    <div aria-hidden className="flex flex-col gap-3">
      <Skeleton className="h-6.5 w-45 rounded-sm" />
      {asTable ? (
        <Card className="gap-0 overflow-hidden py-0 sm:gap-0 sm:py-0">
          <div className="h-10 bg-muted" />
          {ROWS.map((row) => (
            <div key={row} className="flex items-center gap-4 border-t border-border p-4">
              <Skeleton className="size-8 shrink-0 rounded-full" />
              <Skeleton className="h-3.5 flex-3 rounded-sm" />
              <Skeleton className="h-3.5 flex-2 rounded-sm" />
              <Skeleton className="h-3.5 flex-3 rounded-sm" />
              <Skeleton className="h-3.5 flex-2 rounded-sm" />
              <Skeleton className="h-3.5 flex-2 rounded-sm" />
            </div>
          ))}
        </Card>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 md:gap-4 lg:grid-cols-3">
          {ROWS.map((row) => (
            <Card key={row} className="gap-4 p-5 sm:gap-4 sm:p-5">
              <div className="flex items-center gap-3">
                <Skeleton className="size-11 shrink-0 rounded-full" />
                <div className="flex grow flex-col gap-2">
                  <Skeleton className="h-4.5 w-3/5 rounded-sm" />
                  <Skeleton className="h-5 w-2/5 rounded-sm" />
                </div>
              </div>
              <Skeleton className="h-3.5 w-3/4 rounded-sm" />
              <Skeleton className="h-11" />
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
