import { useState, type ComponentProps } from 'react'
import { useTranslation } from 'react-i18next'
import { Eye, EyeOff } from 'lucide-react'

import { type DigitsInputProps, GroupedDigitsInput } from '@/shared/ui/grouped-digits-input'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, InputGroupText } from '@/shared/ui/input-group'

import { formatPhoneDigits, toPhoneDigits } from '../lib/phone'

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
