/**
 * Helpers for inputs that hold digits but show them grouped ("90 123 45 67",
 * "150 000"). The form keeps only the digits; the input shows the grouping.
 */

export type Reformatted = { digits: string; display: string; caret: number }

type Edit = {
  /** Digits before this change, as the form holds them. */
  previousDigits: string
  /** InputEvent.inputType, e.g. "deleteContentBackward". */
  inputType?: string
}

/**
 * Re-formats an input value after the user typed, pasted or deleted, and keeps
 * the caret after the same digit it was after, so editing in the middle does not
 * jump to the end.
 *
 * Backspace or Delete on a group separator removes the digit next to it, so the
 * caret never gets stuck in front of a space.
 */
export function reformatDigits(
  raw: string,
  caret: number,
  toDigits: (raw: string) => string,
  format: (digits: string) => string,
  edit?: Edit,
): Reformatted {
  let digits = toDigits(raw)
  // How many digits were before the caret, capped by what survived toDigits.
  let digitsBeforeCaret = Math.min(raw.slice(0, caret).replace(/\D/g, '').length, digits.length)

  const onlySeparatorDeleted =
    edit !== undefined && digits === edit.previousDigits && raw.length < format(edit.previousDigits).length

  if (onlySeparatorDeleted) {
    if (edit.inputType === 'deleteContentBackward' && digitsBeforeCaret > 0) {
      digits = digits.slice(0, digitsBeforeCaret - 1) + digits.slice(digitsBeforeCaret)
      digitsBeforeCaret -= 1
    } else if (edit.inputType === 'deleteContentForward' && digitsBeforeCaret < digits.length) {
      digits = digits.slice(0, digitsBeforeCaret) + digits.slice(digitsBeforeCaret + 1)
    }
    digits = toDigits(digits)
    digitsBeforeCaret = Math.min(digitsBeforeCaret, digits.length)
  }

  const display = format(digits)

  let seen = 0
  let nextCaret = 0
  while (nextCaret < display.length && seen < digitsBeforeCaret) {
    if (/\d/.test(display[nextCaret])) seen += 1
    nextCaret += 1
  }

  return { digits, display, caret: nextCaret }
}
