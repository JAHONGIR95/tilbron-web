import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
} from "lucide-react"
import { Toaster as Sonner, type ToasterProps } from "sonner"

// Light theme only for now. When the dark theme lands, pass the active theme here.
const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="light"
      className="toaster group"
      icons={{
        success: <CircleCheckIcon aria-hidden className="size-5 text-status-completed-foreground" />,
        info: <InfoIcon aria-hidden className="size-5 text-status-confirmed-foreground" />,
        warning: <TriangleAlertIcon aria-hidden className="size-5 text-status-pending-foreground" />,
        error: <OctagonXIcon aria-hidden className="size-5 text-destructive" />,
        loading: <Loader2Icon aria-hidden className="size-5 motion-safe:animate-spin" />,
      }}
      toastOptions={{
        classNames: {
          toast: "rounded-lg! border-border! shadow-lg! p-4! gap-3! font-sans",
          title: "text-sm! font-semibold!",
          description: "text-sm! text-muted-foreground!",
        },
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)",
        } as React.CSSProperties
      }
      {...props}
    />
  )
}

export { Toaster }
