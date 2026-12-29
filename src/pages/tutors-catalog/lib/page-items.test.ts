import { describe, expect, it } from 'vitest'

import { getPageItems } from './page-items'

describe('getPageItems', () => {
  it('shows every page up to 7', () => {
    expect(getPageItems(1, 1)).toEqual([1])
    expect(getPageItems(4, 7)).toEqual([1, 2, 3, 4, 5, 6, 7])
  })

  it('collapses the tail at the start', () => {
    expect(getPageItems(1, 10)).toEqual([1, 2, 3, 4, 'ellipsis', 10])
  })

  it('collapses both sides in the middle', () => {
    expect(getPageItems(5, 10)).toEqual([1, 'ellipsis', 4, 5, 6, 'ellipsis', 10])
  })

  it('collapses the head at the end', () => {
    expect(getPageItems(10, 10)).toEqual([1, 'ellipsis', 7, 8, 9, 10])
  })
})
