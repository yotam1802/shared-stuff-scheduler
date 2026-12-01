import { DAY_END_HOUR, DAY_START_HOUR } from './dates'

// Booking intervals and calendar dimensions.
export const SLOT_MINUTES = 30
export const HOUR_HEIGHT_PX = 44

export const DAY_START_MINUTES = DAY_START_HOUR * 60
export const DAY_END_MINUTES = DAY_END_HOUR * 60
export const VISIBLE_MINUTES = DAY_END_MINUTES - DAY_START_MINUTES

/** Converts a time into a percentage position within the visible calendar. */
export const minutesToPercent = (minutesFromMidnight: number) =>
  ((minutesFromMidnight - DAY_START_MINUTES) / VISIBLE_MINUTES) * 100

/** Formats a duration in minutes as human-readable text. */
export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60
  const parts: string[] = []
  
  if (hours > 0) {
     parts.push(`${hours} ${hours === 1 ? 'hour' : 'hours'}`)
  }

  if (remainingMinutes > 0) {
    parts.push(`${remainingMinutes} minutes`)
  }

  return parts.join(' ')
}
