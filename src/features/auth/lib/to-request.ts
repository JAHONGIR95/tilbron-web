import { somToTiyin } from '@/shared/lib'

import { toApiPhone } from './phone'
import type { LoginFormValues, RegisterFormOutput } from './schemas'

/** Body of POST /auth/login (docs/TILBRON_BRIEF.md §5). */
export type LoginRequest = {
  phone: string
  password: string
}

/** Body of POST /auth/register (docs/TILBRON_BRIEF.md §5). `tutor` only when role = tutor. */
export type RegisterRequest =
  | {
      role: 'student'
      fullName: string
      phone: string
      password: string
    }
  | {
      role: 'tutor'
      fullName: string
      phone: string
      password: string
      tutor: {
        subjectId: number
        pricePerHourTiyin: number
        bio: string
      }
    }

export function toLoginRequest(values: LoginFormValues): LoginRequest {
  return { phone: toApiPhone(values.phone), password: values.password }
}

/** Validated form values → API body: +998 phone, price soʻm → tiyin, `tutor` only for tutors. */
export function toRegisterRequest(values: RegisterFormOutput): RegisterRequest {
  const base = {
    fullName: values.fullName,
    phone: toApiPhone(values.phone),
    password: values.password,
  }

  if (values.role === 'student') return { role: 'student', ...base }

  return {
    role: 'tutor',
    ...base,
    tutor: {
      subjectId: values.subjectId,
      pricePerHourTiyin: somToTiyin(values.price),
      bio: values.bio,
    },
  }
}
