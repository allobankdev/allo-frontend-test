/**
 * Calendar math on ISO `YYYY-MM-DD` strings. Everything is computed in UTC, so
 * a date never shifts with the viewer's time zone or a DST change.
 */

export interface CalendarDate {
  year: number
  /** 1 to 12. */
  month: number
  day: number
}

const pad = (value: number, length = 2) => String(value).padStart(length, '0')

function fromUtc (date: Date): string {
  return `${pad(date.getUTCFullYear(), 4)}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`
}

function utc (year: number, month: number, day: number): Date {
  const date = new Date(0)
  // setUTCFullYear, unlike Date.UTC, does not turn years 0-99 into 1900+.
  date.setUTCFullYear(year, month - 1, day)
  return date
}

export function toIso ({ year, month, day }: CalendarDate): string {
  return fromUtc(utc(year, month, day))
}

/** Parts of a real calendar date, or null ("2020-02-31" is not one). */
export function parseIso (value: string): CalendarDate | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return null
  const parts = { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) }
  return toIso(parts) === value ? parts : null
}

/** Today in the viewer's own time zone. */
export function todayIso (now = new Date()): string {
  return toIso({ year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() })
}

export function daysInMonth (year: number, month: number): number {
  return utc(year, month + 1, 0).getUTCDate()
}

export function addDays (iso: string, days: number): string {
  const { year, month, day } = parseIso(iso)!
  return fromUtc(utc(year, month, day + days))
}

/** Same day in another month, clamped to its last day (Jan 31 + 1 = Feb 28). */
export function addMonths (iso: string, months: number): string {
  const { year, month, day } = parseIso(iso)!
  const first = utc(year, month + months, 1)
  const target = { year: first.getUTCFullYear(), month: first.getUTCMonth() + 1 }
  return toIso({ ...target, day: Math.min(day, daysInMonth(target.year, target.month)) })
}

/** 0 is Sunday. */
export function weekday (iso: string): number {
  const { year, month, day } = parseIso(iso)!
  return utc(year, month, day).getUTCDay()
}

/** Weeks of a month, Sunday first. Cells outside the month are null. */
export function monthWeeks (year: number, month: number): Array<Array<string | null>> {
  const lead = weekday(toIso({ year, month, day: 1 }))
  const cells: Array<string | null> = Array.from({ length: lead }, () => null)
  for (let day = 1; day <= daysInMonth(year, month); day++) cells.push(toIso({ year, month, day }))
  while (cells.length % 7 !== 0) cells.push(null)
  return Array.from({ length: cells.length / 7 }, (_, week) => cells.slice(week * 7, week * 7 + 7))
}

/** "20180511" (numeric keyboards often lack a dash) becomes "2018-05-11". */
export function formatTypedDate (value: string): string {
  const digits = /^(\d{4})(\d{2})(\d{2})$/.exec(value.trim())
  return digits ? `${digits[1]}-${digits[2]}-${digits[3]}` : value
}
