import { useState, type ComponentProps } from 'react'
import { useTranslation } from 'react-i18next'
import { Eye, EyeOff } from 'lucide-react'

import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, InputGroupText } from '@/shared/ui/input-group'

import { reformatDigits } from '../lib/digits-input'
import { formatPhoneDigits, toPhoneDigits } from '../lib/phone'
import { formatPriceDigits, toPriceDigits } from '../lib/price'

type DigitsInputProps = Omit<ComponentProps<'input'>, 'value' | 'onChange' | 'type'> & {
  /** Digits only, as the form holds them. */
  value: string
  onValueChange: (digits: string) => void
}

/** An input that keeps digits in the form but shows them grouped, with a stable caret. */
function GroupedDigitsInput({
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

/** Phone with a fixed "+998" inside the field; the user types 9 digits shown as "90 123 45 67". */
export function PhoneInput(props: DigitsInputProps) {
  const { t } = useTranslation()
  return (
    <InputGroup>
      <InputGroupAddon>
        <InputGroupText aria-hidden className="text-muted-foreground">
          {t('auth.fields.phonePrefix')}
        </InputGroupText>
      </InputGroupAddon>
      <GroupedDigitsInput
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        placeholder={t('auth.fields.phonePlaceholder')}
        className="tabular-nums"
        toDigits={toPhoneDigits}
        format={formatPhoneDigits}
        {...props}
      />
    </InputGroup>
  )
}

/** Hourly price in whole soʻm, shown as "150 000" with "soʻm / soat" after it. */
export function PriceInput(props: DigitsInputProps) {
  const { t } = useTranslation()
  return (
    <InputGroup>
      <GroupedDigitsInput
        type="text"
        inputMode="numeric"
        autoComplete="off"
        placeholder={t('auth.fields.pricePlaceholder')}
        className="tabular-nums"
        toDigits={toPriceDigits}
        format={formatPriceDigits}
        {...props}
      />
      <InputGroupAddon align="inline-end">
        <InputGroupText aria-hidden>{t('auth.fields.priceUnit')}</InputGroupText>
      </InputGroupAddon>
    </InputGroup>
  )
}

/** Password with a show/hide toggle (aria-pressed). */
export function PasswordInput(props: Omit<ComponentProps<'input'>, 'type'>) {
  const { t } = useTranslation()
  const [visible, setVisible] = useState(false)

  return (
    <InputGroup>
      <InputGroupInput type={visible ? 'text' : 'password'} spellCheck={false} autoCapitalize="none" {...props} />
      <InputGroupAddon align="inline-end">
        <InputGroupButton
          size="icon-sm"
          aria-label={t('auth.fields.showPassword')}
          aria-pressed={visible}
          aria-controls={props.id}
          onClick={() => setVisible((v) => !v)}
        >
          {visible ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  )
}
