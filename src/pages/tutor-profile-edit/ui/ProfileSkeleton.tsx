import { Card } from '@/shared/ui/card'
import { Separator } from '@/shared/ui/separator'
import { Skeleton } from '@/shared/ui/skeleton'

/** Shape of the form card, plus the preview card on desktop. */
export function ProfileSkeleton() {
  return (
    <div aria-hidden className="flex items-start gap-10">
      <Card className="max-w-[680px] min-w-0 flex-1 gap-5 p-5 sm:gap-5 sm:p-6">
        <div className="flex items-center gap-4">
          <Skeleton className="size-14 shrink-0 rounded-full" />
          <div className="flex grow flex-col gap-2">
            <Skeleton className="h-5 w-1/2 rounded-sm" />
            <Skeleton className="h-5 w-1/4 rounded-sm" />
          </div>
        </div>
        <Separator />
        <div className="flex flex-col gap-2">
          <Skeleton className="h-3.5 w-[30%] rounded-sm" />
          <Skeleton className="h-10" />
        </div>
        <div className="flex flex-col gap-2">
          <Skeleton className="h-3.5 w-1/5 rounded-sm" />
          <Skeleton className="h-30" />
        </div>
        <Skeleton className="h-11 sm:h-10 sm:w-24" />
      </Card>
      <Card className="mt-8 hidden w-90 shrink-0 gap-4 p-5 sm:gap-4 sm:p-5 lg:flex">
        <Skeleton className="h-5 w-3/5 rounded-sm" />
        <Skeleton className="h-10" />
        <Skeleton className="h-10" />
      </Card>
    </div>
  )
}
