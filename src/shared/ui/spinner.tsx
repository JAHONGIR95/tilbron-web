import * as React from "react"
import { Loader2Icon } from "lucide-react"

import { cn } from "@/shared/lib/utils"

/**
 * Decorative by default: the surrounding text ("Kuting…") says what is happening.
 * Pass role="status" and an aria-label (via t()) to make it announce on its own.
 */
function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <Loader2Icon
      aria-hidden={props["aria-label"] ? undefined : true}
      className={cn("size-4 motion-safe:animate-spin", className)}
      {...props}
    />
  )
}

export { Spinner }
