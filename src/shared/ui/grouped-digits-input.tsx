import type { ComponentProps } from 'react'

import { reformatDigits } from '@/shared/lib/digits-input'
import { InputGroupInput } from '@/shared/ui/input-group'

export type DigitsInputProps = Omit<ComponentProps<'input'>, 'value' | 'onChange' | 'type'> & {
  /** Digits only, as the form holds them. */
  value: string
  onValueChange: (digits: string) => void
}

/** An input that keeps digits in the form but shows them grouped, with a stable caret. */
export function GroupedDigitsInput({
  value,
  onValueChange,
  toDigits,
  format,
  ...props
}: DigitsInputProps & {
  type: 'tel' | 'text'
  toDigits: (raw: string) => string
  format: (digits: string) => string
}) {
  return (
    <InputGroupInput
      {...props}
      value={format(value)}
      onChange={(event) => {
        const input = event.currentTarget
        const next = reformatDigits(input.value, input.selectionStart ?? input.value.length, toDigits, format, {
          previousDigits: value,
          inputType: (event.nativeEvent as InputEvent).inputType,
        })
        onValueChange(next.digits)
        // React re-renders with the formatted value; put the caret back after the same digit.
        requestAnimationFrame(() => {
          if (document.activeElement === input) input.setSelectionRange(next.caret, next.caret)
        })
      }}
    />
  )
}
