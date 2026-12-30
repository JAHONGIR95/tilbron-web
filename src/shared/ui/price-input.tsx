import { useTranslation } from 'react-i18next'

import { formatPriceDigits, toPriceDigits } from '@/shared/lib/price-input'
import { type DigitsInputProps, GroupedDigitsInput } from '@/shared/ui/grouped-digits-input'
import { InputGroup, InputGroupAddon, InputGroupText } from '@/shared/ui/input-group'

type PriceInputProps = DigitsInputProps & {
  /** Text after the amount; "soʻm / soat" by default. */
  unit?: string
}

/** Hourly price in whole soʻm, shown as "150 000" with the unit after it. */
export function PriceInput({ unit, ...props }: PriceInputProps) {
  const { t } = useTranslation()
  return (
    <InputGroup>
      <GroupedDigitsInput
        type="text"
        inputMode="numeric"
        autoComplete="off"
        placeholder={t('common.priceInput.placeholder')}
        className="tabular-nums"
        toDigits={toPriceDigits}
        format={formatPriceDigits}
        {...props}
      />
      <InputGroupAddon align="inline-end">
        <InputGroupText aria-hidden>{unit ?? t('common.priceInput.unit')}</InputGroupText>
      </InputGroupAddon>
    </InputGroup>
  )
}
