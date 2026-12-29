import { cn } from "@/shared/lib/utils"

/** Page width from the design: 1280 px max, 16 px gutters on mobile, 64 px on desktop. */
function PageContainer({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="page-container"
      className={cn("mx-auto w-full max-w-7xl px-4 md:px-8 lg:px-16", className)}
      {...props}
    />
  )
}

export { PageContainer }
