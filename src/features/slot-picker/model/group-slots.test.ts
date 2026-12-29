import { describe, expect, it } from 'vitest'

import { groupSlotsByDay } from './group-slots'

describe('groupSlotsByDay', () => {
  it('groups by the Tashkent day, not the UTC day', () => {
    const days = groupSlotsByDay([
      { startsAt: '2030-01-20T05:00:00.000Z' }, // 20 Jan 10:00 Tashkent
      { startsAt: '2030-01-19T19:30:00.000Z' }, // 20 Jan 00:30 Tashkent (UTC still 19 Jan)
      { startsAt: '2030-01-19T18:00:00.000Z' }, // 19 Jan 23:00 Tashkent
    ])

    expect(days.map((d) => d.dateKey)).toEqual(['2030-01-19', '2030-01-20'])
    expect(days.map((d) => d.label)).toEqual(['Shanba, 19-yanvar', 'Yakshanba, 20-yanvar'])
    expect(days[1].slots.map((s) => s.startsAt)).toEqual([
      '2030-01-19T19:30:00.000Z',
      '2030-01-20T05:00:00.000Z',
    ])
  })

  it('sorts days and times even when the API order is mixed', () => {
    const days = groupSlotsByDay([
      { startsAt: '2030-01-22T09:00:00.000Z' },
      { startsAt: '2030-01-21T06:00:00.000Z' },
      { startsAt: '2030-01-21T04:00:00.000Z' },
    ])

    expect(days.map((d) => d.dateKey)).toEqual(['2030-01-21', '2030-01-22'])
    expect(days[0].slots.map((s) => s.startsAt)).toEqual([
      '2030-01-21T04:00:00.000Z',
      '2030-01-21T06:00:00.000Z',
    ])
  })

  it('returns no days for no slots', () => {
    expect(groupSlotsByDay([])).toEqual([])
  })
})
