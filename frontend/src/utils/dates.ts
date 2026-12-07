// Assumes users have their system timezone set to Alberta Time.

// Calendar displays reservations from 8am - 5pm.
export const DAY_START_HOUR = 8
export const DAY_END_HOUR = 17

// Ensures date and time values follow YYYY-MM-DD and HH:mm formats.
const pad = (n: number) => String(n).padStart(2, '0')

/** Converts a local date and time to a timestamp in milliseconds. */
export function dateTimeToMs(date: string, time: string): number {
  return new Date(`${date}T${time}:00`).getTime()
}

/** Returns the local calendar date in YYYY-MM-DD format. */
export function dateOf(timestamp: number): string {
  const date = new Date(timestamp)

  const year = date.getFullYear()
  const month = pad(date.getMonth() + 1) // Months are zero-indexed.
  const day = pad(date.getDate())

  return `${year}-${month}-${day}`
}

/** Returns the number of minutes since local midnight. */
export function minutesSinceMidnight(timestamp: number): number {
  const date = new Date(timestamp)
  const hours = date.getHours()
  const minutes = date.getMinutes()

  return hours * 60 + minutes
}

/** Returns today's date in YYYY-MM-DD format. */
export function todayDate(now: number = Date.now()): string {
  return dateOf(now)
}

/** 
 * Converts a date string to a UTC Date.
 * Uses UTC to avoid timezone issues in calendar calculations.
 */
function toUtcDate(date: string): Date {
  const [year, month, day] = date.split('-').map(Number)

  return new Date(Date.UTC(year, month - 1, day))
}

/** Converts a UTC Date to YYYY-MM-DD format. */
function fromUtcDate(date: Date): string {
  const year = date.getUTCFullYear()
  const month = pad(date.getUTCMonth() + 1)
  const day = pad(date.getUTCDate())

  return `${year}-${month}-${day}`
}

/** Adds or subtracts days from a calendar date. */
export function addDays(date: string, days: number): string {
  const utcDate = toUtcDate(date)
  utcDate.setUTCDate(utcDate.getUTCDate() + days)

  return fromUtcDate(utcDate)
}

/** Returns the weekday index, starting from Monday (0). */
export function weekdayIndex(date: string): number {
  const weekday = toUtcDate(date).getUTCDay()

  return weekday === 0 ? 6 : weekday - 1
}

/** Checks whether a date falls on Monday through Friday. */
export function isWeekday(date: string): boolean {
  return weekdayIndex(date) < 5
}

/** Returns the Monday of the week containing the given date. */
export function mondayOf(date: string): string {
  const daysSinceMonday = weekdayIndex(date)
  return addDays(date, -daysSinceMonday)
}

/** Checks whether a string represents a valid YYYY-MM-DD date. */
export function isValidDate(date: string): boolean {
  const hasValidFormat = /^\d{4}-\d{2}-\d{2}$/.test(date)

  if (!hasValidFormat) {
    return false
  }

  // Convert the date to UTC and back to detect invalid calendar dates.
  return fromUtcDate(toUtcDate(date)) === date
}

/** Converts a time string to minutes since midnight. */
export function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number)

  return hours * 60 + minutes
}

/** Converts minutes since midnight to HH:mm format. */
export function minutesToTime(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60

  return `${pad(hours)}:${pad(remainingMinutes)}`
}

// Use UTC to prevent calendar dates from shifting during formatting.
const createDateFormatter = (opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', ...opts })

const weekdayFormatter = createDateFormatter({ weekday: 'short' })
const monthDayFormatter = createDateFormatter({ month: 'short', day: 'numeric' })
const longDateFormatter = createDateFormatter({ weekday: 'long', month: 'long', day: 'numeric' })

// Returns the abbreviated weekday (e.g. "Thu").
export const formatWeekday = (date: string) => weekdayFormatter.format(toUtcDate(date))
// Returns the day of the month (e.g. "3").
export const formatDayNumber = (date: string) => String(toUtcDate(date).getUTCDate())
// Returns the abbreviated month and day (e.g. "Dec 3").
export const formatMonthDay = (date: string) => monthDayFormatter.format(toUtcDate(date))
// Returns the full weekday, month and day (e.g. "Thursday, December 3").
export const formatLongDate = (date: string) => longDateFormatter.format(toUtcDate(date))

/** Formats a 24-hour time string using AM/PM. */
export function formatClock(time: string, alwaysShowMinutes = false): string {
  const [hours, minutes] = time.split(':').map(Number)
  const suffix = hours >= 12 ? 'PM' : 'AM'
  const displayHour = hours % 12 || 12

  if (minutes === 0 && !alwaysShowMinutes) {
    return `${displayHour} ${suffix}`
  }

  return `${displayHour}:${pad(minutes)} ${suffix}`
}

/** Formats an hour as a calendar time label (e.g. "8 AM" or "5 PM"). */
export function formatHourLabel(hour: number): string {
  return formatClock(minutesToTime(hour * 60))
}

/** Formats a week range (e.g. "Nov 23 – 27" or "Nov 30 – Dec 4") */
export function formatWeekRange(start: string, endInclusive: string): string {
  const sameMonth = toUtcDate(start).getUTCMonth() === toUtcDate(endInclusive).getUTCMonth()

  const startLabel = formatMonthDay(start)
  const endLabel = sameMonth
    ? formatDayNumber(endInclusive)
    : formatMonthDay(endInclusive)

  return `${startLabel} – ${endLabel}`
}

/** Formats the year or years covered by a week (e.g. "2026" or "2026 – 2027"). */
export function formatWeekYear(start: string, endInclusive: string): string {
  const startYear = toUtcDate(start).getUTCFullYear()
  const endYear = toUtcDate(endInclusive).getUTCFullYear()

  return startYear === endYear
    ? String(startYear)
    : `${startYear} – ${endYear}`
}

/** Formats two timestamps as a readable time range (e.g. "9 AM – 10:30 AM"). */
export function formatTimeRange(startMs: number, endMs: number): string {
  const start = formatClock(minutesToTime(minutesSinceMidnight(startMs)))
  const end = formatClock(minutesToTime(minutesSinceMidnight(endMs)))

  return `${start} – ${end}`
}
/** Formats a compact time range (e.g. "9–10:30 AM" or "11 AM–1 PM"). */
export function formatShortTimeRange(startMs: number, endMs: number): string {
  const start = formatClock(minutesToTime(minutesSinceMidnight(startMs)))
  const end = formatClock(minutesToTime(minutesSinceMidnight(endMs)))
  const [startTime, startSuffix] = start.split(' ')
  const [, endSuffix] = end.split(' ')

  return startSuffix === endSuffix ? `${startTime}–${end}` : `${start}–${end}`
}

/** Shortens a name to the first name and last initial (e.g. "Priya S."). */
export function shortenName(name: string): string {
  const [first, ...rest] = name.trim().split(/\s+/)
  const last = rest[rest.length - 1]

  return last ? `${first} ${last[0].toUpperCase()}.` : first
}
