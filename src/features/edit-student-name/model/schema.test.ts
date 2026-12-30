import { describe, expect, it } from 'vitest'

import { editNameSchema, NAME_ERRORS } from './schema'

const firstError = (fullName: string) => editNameSchema.safeParse({ fullName }).error?.issues[0].message

describe('editNameSchema', () => {
  it.each([
    ['', NAME_ERRORS.required],
    ['   ', NAME_ERRORS.required],
    ['A', NAME_ERRORS.tooShort],
    [' A ', NAME_ERRORS.tooShort],
    ['a'.repeat(101), NAME_ERRORS.tooLong],
  ])('rejects %j', (value, message) => {
    expect(firstError(value)).toBe(message)
  })

  it.each(['Al', 'a'.repeat(100), 'Dilnoza Oʻrinboyeva'])('accepts %j', (value) => {
    expect(firstError(value)).toBeUndefined()
  })

  it('trims the name', () => {
    expect(editNameSchema.parse({ fullName: '  Dilnoza  ' })).toEqual({ fullName: 'Dilnoza' })
  })
})
