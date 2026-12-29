/**
 * Focuses the first invalid field in the order the user sees them.
 * RHF's own shouldFocusError follows registration order, and Controller fields
 * register after register() fields, so it would skip e.g. the phone field.
 */
export function focusFirstError<Name extends string>(
  order: readonly Name[],
  errors: Partial<Record<Name, unknown>>,
  setFocus: (name: Name) => void,
) {
  const first = order.find((name) => errors[name])
  if (first) setFocus(first)
}

/** Joins the ids that apply into aria-describedby; undefined when none do. */
export function describedBy(...ids: Array<string | false | undefined>) {
  return ids.filter(Boolean).join(' ') || undefined
}
