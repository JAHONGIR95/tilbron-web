import { z } from 'zod'

import { BIO_MAX, BIO_MIN, type Tutor } from '@/entities/tutor'
import { formatMoney, PRICE_MAX_SOM, PRICE_MIN_SOM, somToTiyin, tiyinToSom } from '@/shared/lib'

/** Messages are i18n keys; the form renders them with t(message, errorParams()). */
export const PROFILE_ERRORS = {
  priceRequired: 'tutor.errors.priceRequired',
  priceTooLow: 'tutor.errors.priceTooLow',
  priceTooHigh: 'tutor.errors.priceTooHigh',
  bioTooShort: 'tutor.errors.bioTooShort',
  bioTooLong: 'tutor.errors.bioTooLong',
} as const

export type ProfileErrorKey = (typeof PROFILE_ERRORS)[keyof typeof PROFILE_ERRORS]

export function errorParams(field: 'price' | 'bio') {
  return field === 'price'
    ? { min: formatMoney(somToTiyin(PRICE_MIN_SOM)), max: formatMoney(somToTiyin(PRICE_MAX_SOM)) }
    : { min: BIO_MIN, max: BIO_MAX }
}

/** Whole soʻm, digits only. */
const price = z
  .string()
  .regex(/^\d+$/, PROFILE_ERRORS.priceRequired)
  .transform(Number)
  .pipe(z.number().min(PRICE_MIN_SOM, PROFILE_ERRORS.priceTooLow).max(PRICE_MAX_SOM, PROFILE_ERRORS.priceTooHigh))

export const editTutorProfileSchema = z.object({
  price,
  bio: z.string().trim().min(BIO_MIN, PROFILE_ERRORS.bioTooShort).max(BIO_MAX, PROFILE_ERRORS.bioTooLong),
})

/** What the form holds: price is digits in soʻm. */
export type EditTutorProfileValues = z.input<typeof editTutorProfileSchema>
export type EditTutorProfileOutput = z.output<typeof editTutorProfileSchema>

export function toFormValues({ pricePerHourTiyin, bio }: Pick<Tutor, 'pricePerHourTiyin' | 'bio'>): EditTutorProfileValues {
  return { price: String(tiyinToSom(pricePerHourTiyin)), bio }
}

/** What is typed now, for a live preview. No price while it is not a valid one. */
export type TutorProfileDraft = { pricePerHourTiyin?: number; bio: string }

export function toDraft(values: EditTutorProfileValues): TutorProfileDraft {
  const parsed = price.safeParse(values.price)
  return { pricePerHourTiyin: parsed.success ? somToTiyin(parsed.data) : undefined, bio: values.bio }
}
