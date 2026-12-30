import { RefreshCw } from 'lucide-react'
import { toast } from 'sonner'

import { i18n } from '@/shared/i18n'

const SUCCESS_DURATION_MS = 4_000

type NotifyOptions = { description?: string }

type NotifyErrorOptions = NotifyOptions & {
  /** One error per key: a new one replaces the old one, and dismissError(key) removes it. */
  key: string
  onRetry?: () => void
}

/**
 * Every error gets a fresh sonner id. Sonner removes a dismissed toast by id
 * 200 ms later, so reusing the id would also remove the error of a fast retry.
 */
const errorIds = new Map<string, string | number>()

/** Success toast: green icon, closes after 4 s. */
export function notifySuccess(title: string, options: NotifyOptions = {}) {
  toast.success(title, { ...options, duration: SUCCESS_DURATION_MS })
}

/** Error toast: destructive border, stays until closed; "Qayta urinish" when a retry makes sense. */
export function notifyError(title: string, { key, description, onRetry }: NotifyErrorOptions) {
  dismissError(key)
  const id = toast.error(title, {
    description,
    duration: Infinity,
    closeButton: true,
    action: onRetry && {
      label: (
        <>
          <RefreshCw aria-hidden className="size-4" />
          {i18n.t('common.retry')}
        </>
      ),
      onClick: onRetry,
    },
  })
  errorIds.set(key, id)
}

export function dismissError(key: string) {
  const id = errorIds.get(key)
  if (id === undefined) return
  errorIds.delete(key)
  toast.dismiss(id)
}
