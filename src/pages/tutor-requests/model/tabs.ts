export const REQUEST_TABS = ['pending', 'confirmed'] as const
export type RequestTab = (typeof REQUEST_TABS)[number]

/** Reads ?tab=; anything unknown or missing is the pending tab. */
export function parseTab(raw: string | null): RequestTab {
  return REQUEST_TABS.find((tab) => tab === raw) ?? 'pending'
}
