import { Card } from '@/shared/ui/card'
import { Skeleton } from '@/shared/ui/skeleton'

/** Same shape as TutorCard. Wrap a list of these in an element with aria-busy. */
export function TutorCardSkeleton() {
  return (
    <Card aria-hidden className="gap-4 p-5 sm:gap-4 sm:py-5">
      <div className="flex items-center gap-3">
        <Skeleton className="size-12 shrink-0 rounded-full" />
        <div className="flex grow flex-col gap-2">
          <Skeleton className="h-4.5 w-3/5 rounded-sm" />
          <Skeleton className="h-5 w-20 rounded-sm" />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-3.5 rounded-sm" />
        <Skeleton className="h-3.5 w-[70%] rounded-sm" />
      </div>
      <Skeleton className="h-6 w-36 rounded-sm" />
      <Skeleton className="h-10" />
    </Card>
  )
}
