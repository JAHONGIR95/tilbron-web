import { z } from 'zod'

// Limits from docs/TILBRON_BRIEF.md §5 (PATCH /students/me).
export const STUDENT_NAME_MIN = 2
export const STUDENT_NAME_MAX = 100

/** Messages are i18n keys; the form renders them with t(). */
export const NAME_ERRORS = {
  required: 'student.errors.fullNameRequired',
  tooShort: 'student.errors.fullNameTooShort',
  tooLong: 'student.errors.fullNameTooLong',
} as const

export type NameErrorKey = (typeof NAME_ERRORS)[keyof typeof NAME_ERRORS]

export const editNameSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, NAME_ERRORS.required)
    .min(STUDENT_NAME_MIN, NAME_ERRORS.tooShort)
    .max(STUDENT_NAME_MAX, NAME_ERRORS.tooLong),
})

export type EditNameValues = z.infer<typeof editNameSchema>
