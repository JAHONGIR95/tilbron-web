import { describe, expect, it } from 'vitest'

import uz from './locales/uz.json'

function collectStrings(value: unknown, path = ''): Array<[string, string]> {
  if (typeof value === 'string') return [[path, value]]
  if (Array.isArray(value)) return value.flatMap((v, i) => collectStrings(v, `${path}[${i}]`))
  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([k, v]) => collectStrings(v, path ? `${path}.${k}` : k))
  }
  return []
}

describe('uz.json', () => {
  const strings = collectStrings(uz)

  it('has strings to check', () => {
    expect(strings.length).toBeGreaterThan(0)
  })

  it.each(strings)('%s uses ʻ (U+02BB) / ʼ (U+02BC), never \' ‘ ’', (_path, text) => {
    expect(text).not.toMatch(/['\u2018\u2019]/)
  })
})
