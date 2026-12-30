import { describe, expect, it } from 'vitest'

import { editTutorProfileSchema, PROFILE_ERRORS, toDraft, toFormValues } from './schema'

const bio = 'a'.repeat(50)
const firstError = (values: { price: string; bio: string }) =>
  editTutorProfileSchema.safeParse(values).error?.issues[0].message

describe('editTutorProfileSchema', () => {
  it.each([
    [{ price: '', bio }, PROFILE_ERRORS.priceRequired],
    [{ price: '9999', bio }, PROFILE_ERRORS.priceTooLow],
    [{ price: '2000001', bio }, PROFILE_ERRORS.priceTooHigh],
    [{ price: '150000', bio: ` ${'a'.repeat(49)} ` }, PROFILE_ERRORS.bioTooShort],
    [{ price: '150000', bio: 'a'.repeat(501) }, PROFILE_ERRORS.bioTooLong],
  ])('rejects %j', (values, message) => {
    expect(firstError(values)).toBe(message)
  })

  it('accepts the limits, with a numeric price and a trimmed bio', () => {
    expect(editTutorProfileSchema.parse({ price: '10000', bio: ` ${bio} ` })).toEqual({ price: 10_000, bio })
    expect(editTutorProfileSchema.parse({ price: '2000000', bio: 'a'.repeat(500) }).price).toBe(2_000_000)
  })
})

it('toFormValues shows the price in soʻm', () => {
  expect(toFormValues({ pricePerHourTiyin: 15_000_000, bio })).toEqual({ price: '150000', bio })
})

it('toDraft has a price in tiyin only while it is valid', () => {
  expect(toDraft({ price: '175000', bio: 'x' })).toEqual({ pricePerHourTiyin: 17_500_000, bio: 'x' })
  expect(toDraft({ price: '17', bio: 'x' })).toEqual({ pricePerHourTiyin: undefined, bio: 'x' })
})
