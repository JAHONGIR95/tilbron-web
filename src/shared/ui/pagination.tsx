import * as React from "react"
import { ChevronLeftIcon, ChevronRightIcon, MoreHorizontalIcon } from "lucide-react"
import { Slot } from "radix-ui"

import { cn } from "@/shared/lib/utils"
import { buttonVariants, type Button } from "@/shared/ui/button"

// shadcn/ui pagination. Changes: PaginationLink supports `asChild` (for router
// links), and Previous/Next take their text from props (no English defaults).

function Pagination({ className, ...props }: React.ComponentProps<"nav">) {
  return (
    <nav
      data-slot="pagination"
      className={cn("mx-auto flex w-full justify-center", className)}
      {...props}
    />
  )
}

function PaginationContent({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="pagination-content"
      className={cn("flex flex-row items-center gap-1", className)}
      {...props}
    />
  )
}

function PaginationItem({ ...props }: React.ComponentProps<"li">) {
  return <li data-slot="pagination-item" {...props} />
}

type PaginationLinkProps = {
  isActive?: boolean
  asChild?: boolean
} & Pick<React.ComponentProps<typeof Button>, "size"> &
  React.ComponentProps<"a">

function PaginationLink({
  className,
  isActive,
  size = "icon",
  asChild = false,
  ...props
}: PaginationLinkProps) {
  const Comp = asChild ? Slot.Root : "a"

  return (
    <Comp
      aria-current={isActive ? "page" : undefined}
      data-slot="pagination-link"
      data-active={isActive}
      className={cn(
        buttonVariants({
          variant: isActive ? "outline" : "ghost",
          size,
        }),
        "tabular-nums",
        className
      )}
      {...props}
    />
  )
}

type PaginationStepProps = PaginationLinkProps & {
  /** Visible text (hidden below sm); also used as the accessible name. */
  label: string
}

function PaginationPrevious({ className, label, children, ...props }: PaginationStepProps) {
  return (
    <PaginationLink aria-label={label} size="default" className={cn("gap-1 px-2.5 sm:pl-2.5", className)} {...props}>
      {children ?? (
        <>
          <ChevronLeftIcon aria-hidden />
          <span className="hidden sm:block">{label}</span>
        </>
      )}
    </PaginationLink>
  )
}

function PaginationNext({ className, label, children, ...props }: PaginationStepProps) {
  return (
    <PaginationLink aria-label={label} size="default" className={cn("gap-1 px-2.5 sm:pr-2.5", className)} {...props}>
      {children ?? (
        <>
          <span className="hidden sm:block">{label}</span>
          <ChevronRightIcon aria-hidden />
        </>
      )}
    </PaginationLink>
  )
}

function PaginationEllipsis({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      aria-hidden
      data-slot="pagination-ellipsis"
      className={cn("flex size-10 items-center justify-center text-muted-foreground", className)}
      {...props}
    >
      <MoreHorizontalIcon className="size-4" />
    </span>
  )
}

export {
  Pagination,
  PaginationContent,
  PaginationLink,
  PaginationItem,
  PaginationPrevious,
  PaginationNext,
  PaginationEllipsis,
}
