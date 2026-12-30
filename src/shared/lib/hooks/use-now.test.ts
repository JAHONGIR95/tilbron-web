import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import { useNow } from './use-now'

const START = Date.parse('2026-12-22T05:59:30.000Z')

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(START)
})
afterEach(() => {
  vi.useRealTimers()
})

it('moves on every minute and stops after the unmount', () => {
  const { result, unmount } = renderHook(() => useNow())
  expect(result.current).toBe(START)

  act(() => vi.advanceTimersByTime(59_000))
  expect(result.current).toBe(START)
  act(() => vi.advanceTimersByTime(1_000))
  expect(result.current).toBe(START + 60_000)

  unmount()
  expect(vi.getTimerCount()).toBe(0)
})
