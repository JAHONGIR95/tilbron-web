import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
} from "lucide-react"
import { useTranslation } from "react-i18next"
import { Toaster as Sonner, type ToasterProps } from "sonner"

// Light theme only for now. When the dark theme lands, pass the active theme here.
// Position from the design: bottom right on desktop, full width at the bottom on mobile.
const Toaster = ({ ...props }: ToasterProps) => {
  const { t } = useTranslation()

  return (
    <Sonner
      theme="light"
      position="bottom-right"
      offset={24}
      mobileOffset={16}
      containerAriaLabel={t("common.notifications")}
      className="toaster group"
      icons={{
        success: <CircleCheckIcon aria-hidden className="size-5 text-status-completed-foreground" />,
        info: <InfoIcon aria-hidden className="size-5 text-status-confirmed-foreground" />,
        warning: <TriangleAlertIcon aria-hidden className="size-5 text-status-pending-foreground" />,
        error: <OctagonXIcon aria-hidden className="size-5 text-destructive" />,
        loading: <Loader2Icon aria-hidden className="size-5 motion-safe:animate-spin" />,
      }}
      toastOptions={{
        closeButtonAriaLabel: t("common.close"),
        classNames: {
          toast: "flex-wrap! items-start! rounded-lg! border-border! shadow-lg! p-4! gap-x-3! gap-y-2! font-sans",
          error: "border-destructive! pr-11!",
          icon: "m-0! size-5!",
          // Takes the rest of the first line, so the action wraps under it.
          content: "flex-[0_0_calc(100%-2rem)]!",
          // Under the text, as in the design: 20 px icon + 12 px gap.
          actionButton:
            "ml-8! mr-auto! h-9! gap-2! rounded-md! border! border-solid! border-input! bg-card! px-3! text-sm! text-foreground! hover:bg-accent! hover:text-accent-foreground! focus-visible:ring-2! focus-visible:ring-ring! focus-visible:ring-offset-2!",
          closeButton:
            "top-3! right-3! left-auto! size-7! transform-none! rounded-sm! border-0! bg-transparent! text-muted-foreground! hover:bg-accent! hover:text-accent-foreground! focus-visible:ring-2! focus-visible:ring-ring! [&_svg]:size-4!",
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
