import { describe, expect, it } from 'vitest'
import { addDays, addMonths, daysInMonth, formatTypedDate, monthWeeks, parseIso, todayIso, weekday } from '@/lib/calendar'

describe('calendar', () => {
  it('accepts only real dates', () => {
    expect(parseIso('2018-05-11')).toEqual({ year: 2018, month: 5, day: 11 })
    expect(parseIso('2024-02-29')).not.toBeNull()
    for (const bad of ['2023-02-29', '2020-02-31', '2018-13-01', '2018-5-11', 'yesterday', '']) {
      expect(parseIso(bad), bad).toBeNull()
    }
  })

  it('moves across month and year ends', () => {
    expect(addDays('2023-12-31', 1)).toBe('2024-01-01')
    expect(addDays('2024-03-01', -1)).toBe('2024-02-29')
    expect(addDays('2018-05-11', 7)).toBe('2018-05-18')
  })

  it('clamps the day when the target month is shorter', () => {
    expect(addMonths('2023-01-31', 1)).toBe('2023-02-28')
    expect(addMonths('2024-02-29', 12)).toBe('2025-02-28')
    expect(addMonths('2024-01-15', -1)).toBe('2023-12-15')
  })

  it('lays a month out in Sunday first weeks', () => {
    const weeks = monthWeeks(2018, 5)
    expect(weeks.every(week => week.length === 7)).toBe(true)
    // 1 May 2018 was a Tuesday.
    expect(weekday('2018-05-01')).toBe(2)
    expect(weeks[0]!.slice(0, 3)).toEqual([null, null, '2018-05-01'])
    expect(weeks.flat().filter(Boolean)).toHaveLength(daysInMonth(2018, 5))
  })

  it('reads today from local calendar fields', () => {
    expect(todayIso(new Date(2026, 11, 1, 23, 59))).toBe('2026-12-01')
  })

  it('adds dashes to eight typed digits and leaves the rest alone', () => {
    expect(formatTypedDate('20180511')).toBe('2018-05-11')
    expect(formatTypedDate(' 20180511 ')).toBe('2018-05-11')
    for (const value of ['2018-05-11', '2018051', 'soon', '']) expect(formatTypedDate(value)).toBe(value)
  })
})
