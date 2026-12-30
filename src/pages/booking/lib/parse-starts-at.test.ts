import { describe, expect, it } from 'vitest'

import { parseStartsAt } from './parse-starts-at'

const now = Date.parse('2030-01-20T05:00:00.000Z')

describe('parseStartsAt', () => {
  it('accepts a future UTC ISO string', () => {
    expect(parseStartsAt('2030-01-20T06:00:00.000Z', now)).toBe('2030-01-20T06:00:00.000Z')
  })

  it.each([null, '', 'abc', '2030-01-21', '2030-13-40T05:00:00.000Z', '2030-01-20T05:00:00.000Z', '2020-01-20T05:00:00.000Z'])(
    'rejects %j',
    (raw) => {
      expect(parseStartsAt(raw, now)).toBeUndefined()
    },
  )
})
