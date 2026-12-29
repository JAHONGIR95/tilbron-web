import { z } from 'zod'

import { formatMoney, somToTiyin } from '@/shared/lib'

import { PHONE_DIGITS } from './phone'
import { PRICE_MAX_SOM, PRICE_MIN_SOM } from './price'

// Limits shared with tilbron-api.
export const PASSWORD_MIN = 8
export const PASSWORD_MAX = 128
export const FULL_NAME_MIN = 3
export const FULL_NAME_MAX = 100
export const BIO_MIN = 50
export const BIO_MAX = 500

/**
 * Error messages are i18n keys, so the schemas stay plain module constants.
 * The UI renders them with t(message, errorParams()).
 */
export const AUTH_ERRORS = {
  phoneIncomplete: 'auth.errors.phoneIncomplete',
  passwordRequired: 'auth.errors.passwordRequired',
  passwordTooShort: 'auth.errors.passwordTooShort',
  passwordTooLong: 'auth.errors.passwordTooLong',
  fullNameRequired: 'auth.errors.fullNameRequired',
  fullNameTooShort: 'auth.errors.fullNameTooShort',
  fullNameTooLong: 'auth.errors.fullNameTooLong',
  subjectRequired: 'auth.errors.subjectRequired',
  priceRequired: 'auth.errors.priceRequired',
  priceTooLow: 'auth.errors.priceTooLow',
  priceTooHigh: 'auth.errors.priceTooHigh',
  bioTooShort: 'auth.errors.bioTooShort',
  bioTooLong: 'auth.errors.bioTooLong',
} as const

export type AuthErrorKey = (typeof AUTH_ERRORS)[keyof typeof AUTH_ERRORS]

/** Interpolation values for every message in AUTH_ERRORS, by field. */
export function errorParams(field: 'password' | 'fullName' | 'price' | 'bio' | 'other') {
  switch (field) {
    case 'password':
      return { min: PASSWORD_MIN, max: PASSWORD_MAX }
    case 'fullName':
      return { min: FULL_NAME_MIN, max: FULL_NAME_MAX }
    case 'price':
      return { min: formatMoney(somToTiyin(PRICE_MIN_SOM)), max: formatMoney(somToTiyin(PRICE_MAX_SOM)) }
    case 'bio':
      return { min: BIO_MIN, max: BIO_MAX }
    default:
      return {}
  }
}

const phone = z.string().regex(new RegExp(`^\\d{${PHONE_DIGITS}}$`), AUTH_ERRORS.phoneIncomplete)

// ---------- Login ----------

export const loginSchema = z.object({
  phone,
  // Only "required" on login, like the backend: old passwords may be shorter.
  password: z.string().min(1, AUTH_ERRORS.passwordRequired).max(PASSWORD_MAX, AUTH_ERRORS.passwordTooLong),
})

/** What the login form holds: phone is the 9 digits after +998. */
export type LoginFormValues = z.input<typeof loginSchema>

// ---------- Register ----------

export const ROLES = ['student', 'tutor'] as const
export type RegisterRole = (typeof ROLES)[number]

const baseFields = {
  fullName: z
    .string()
    .trim()
    .min(1, AUTH_ERRORS.fullNameRequired)
    .min(FULL_NAME_MIN, AUTH_ERRORS.fullNameTooShort)
    .max(FULL_NAME_MAX, AUTH_ERRORS.fullNameTooLong),
  phone,
  password: z
    .string()
    .min(1, AUTH_ERRORS.passwordRequired)
    .min(PASSWORD_MIN, AUTH_ERRORS.passwordTooShort)
    .max(PASSWORD_MAX, AUTH_ERRORS.passwordTooLong),
}

// The form always holds the tutor fields (as strings); they are checked only for tutors.
const studentSchema = z.object({
  role: z.literal('student'),
  ...baseFields,
  subjectId: z.string(),
  price: z.string(),
  bio: z.string(),
})

const tutorSchema = z.object({
  role: z.literal('tutor'),
  ...baseFields,
  subjectId: z.string().regex(/^\d+$/, AUTH_ERRORS.subjectRequired).transform(Number),
  /** Whole soʻm, digits only. */
  price: z
    .string()
    .regex(/^\d+$/, AUTH_ERRORS.priceRequired)
    .transform(Number)
    .pipe(z.number().min(PRICE_MIN_SOM, AUTH_ERRORS.priceTooLow).max(PRICE_MAX_SOM, AUTH_ERRORS.priceTooHigh)),
  bio: z.string().trim().min(BIO_MIN, AUTH_ERRORS.bioTooShort).max(BIO_MAX, AUTH_ERRORS.bioTooLong),
})

export const registerSchema = z.discriminatedUnion('role', [studentSchema, tutorSchema])

/** What the register form holds (all strings; phone is the 9 digits after +998). */
export type RegisterFormValues = {
  role: RegisterRole
  fullName: string
  phone: string
  password: string
  subjectId: string
  price: string
  bio: string
}

export type RegisterFormOutput = z.output<typeof registerSchema>
