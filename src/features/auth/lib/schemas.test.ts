import { describe, expect, it } from 'vitest'

import { AUTH_ERRORS, loginSchema, registerSchema, type RegisterFormValues } from './schemas'
import { toLoginRequest, toRegisterRequest } from './to-request'

const student: RegisterFormValues = {
  role: 'student',
  fullName: '  Aziz Karimov ',
  phone: '901234567',
  password: 'parol2026',
  subjectId: '',
  price: '',
  bio: '',
}

const bio = 'IELTS 8.0, 5 yillik tajriba. Darslar suhbat va yozma mashqlar bilan oʻtadi.'
const tutor: RegisterFormValues = { ...student, role: 'tutor', subjectId: '2', price: '150000', bio }

/** The first message per field (what the form shows), so a test can say which rule failed. */
function errorsOf(values: RegisterFormValues) {
  const result = registerSchema.safeParse(values)
  if (result.success) return {}
  const errors: Record<string, string> = {}
  for (const issue of result.error.issues) errors[issue.path.join('.')] ??= issue.message
  return errors
}

describe('loginSchema', () => {
  it('needs 9 phone digits and a password', () => {
    const result = loginSchema.safeParse({ phone: '9012345', password: '' })
    expect(result.success).toBe(false)
    expect(result.error?.issues.map((i) => i.message)).toEqual([
      AUTH_ERRORS.phoneIncomplete,
      AUTH_ERRORS.passwordRequired,
    ])
  })

  it('accepts a short password (only required on login), but not over 128', () => {
    expect(loginSchema.safeParse({ phone: '901234567', password: 'a' }).success).toBe(true)
    expect(loginSchema.safeParse({ phone: '901234567', password: 'a'.repeat(129) }).success).toBe(false)
  })

  it('maps to the API body', () => {
    expect(toLoginRequest({ phone: '901234567', password: 'x' })).toEqual({ phone: '+998901234567', password: 'x' })
  })
})

describe('registerSchema', () => {
  it('accepts a student without tutor fields', () => {
    expect(errorsOf(student)).toEqual({})
  })

  it('needs a password of 8 to 128 characters', () => {
    expect(errorsOf({ ...student, password: '1234567' })).toEqual({ password: AUTH_ERRORS.passwordTooShort })
    expect(errorsOf({ ...student, password: '12345678' })).toEqual({})
    expect(errorsOf({ ...student, password: 'a'.repeat(128) })).toEqual({})
    expect(errorsOf({ ...student, password: 'a'.repeat(129) })).toEqual({ password: AUTH_ERRORS.passwordTooLong })
  })

  it('checks the name after trimming', () => {
    expect(errorsOf({ ...student, fullName: '   ' }).fullName).toBe(AUTH_ERRORS.fullNameRequired)
    expect(errorsOf({ ...student, fullName: ' Al ' }).fullName).toBe(AUTH_ERRORS.fullNameTooShort)
  })

  it('requires the tutor fields only for a tutor', () => {
    expect(errorsOf({ ...student, role: 'tutor' })).toEqual({
      subjectId: AUTH_ERRORS.subjectRequired,
      price: AUTH_ERRORS.priceRequired,
      bio: AUTH_ERRORS.bioTooShort,
    })
  })

  it('keeps the price between 10 000 and 2 000 000 soʻm', () => {
    expect(errorsOf({ ...tutor, price: '9999' })).toEqual({ price: AUTH_ERRORS.priceTooLow })
    expect(errorsOf({ ...tutor, price: '10000' })).toEqual({})
    expect(errorsOf({ ...tutor, price: '2000000' })).toEqual({})
    expect(errorsOf({ ...tutor, price: '2000001' })).toEqual({ price: AUTH_ERRORS.priceTooHigh })
  })

  it('keeps the bio between 50 and 500 characters, after trimming', () => {
    expect(errorsOf({ ...tutor, bio: ` ${'a'.repeat(49)} ` })).toEqual({ bio: AUTH_ERRORS.bioTooShort })
    expect(errorsOf({ ...tutor, bio: 'a'.repeat(50) })).toEqual({})
    expect(errorsOf({ ...tutor, bio: 'a'.repeat(501) })).toEqual({ bio: AUTH_ERRORS.bioTooLong })
  })
})

describe('toRegisterRequest', () => {
  it('sends a student without the tutor key', () => {
    const request = toRegisterRequest(registerSchema.parse(student))
    expect(request).toEqual({ role: 'student', fullName: 'Aziz Karimov', phone: '+998901234567', password: 'parol2026' })
    expect(request).not.toHaveProperty('tutor')
  })

  it('sends a tutor with the price in tiyin', () => {
    expect(toRegisterRequest(registerSchema.parse(tutor))).toEqual({
      role: 'tutor',
      fullName: 'Aziz Karimov',
      phone: '+998901234567',
      password: 'parol2026',
      tutor: { subjectId: 2, pricePerHourTiyin: 15_000_000, bio },
    })
  })
})
