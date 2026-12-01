import type {
  BookingDraft,
  BookingSlot,
  DraftValidation,
  FieldErrors,
  Reservation,
  ResourceId,
} from '../types/booking'
import { DAY_END_MINUTES, DAY_START_MINUTES, SLOT_MINUTES } from './calendarTime'
import {
  isValidDate,
  isWeekday,
  minutesToTime,
  timeToMinutes,
  todayDate,
  dateTimeToMs,
} from './dates'

/** Checks whether two time ranges overlap, allowing back-to-back bookings. */
export function overlaps(
  startA: number,
  endA: number,
  startB: number,
  endB: number,
): boolean {
  return startA < endB && endA > startB
}

/** Finds the first reservation for the resource that overlaps the given time range. */
export function findConflict(
  reservations: Reservation[],
  resourceId: ResourceId,
  startMs: number,
  endMs: number,
): Reservation | undefined {
  return reservations.find(
    (reservation) =>
      reservation.resourceId === resourceId &&
      overlaps(startMs, endMs, Date.parse(reservation.startTime), Date.parse(reservation.endTime)),
  )
}

/** Returns reservations for the selected resource that overlap the displayed week. */
export function reservationsInWeek(
  reservations: Reservation[],
  resourceId: ResourceId | null,
  weekStart: string,
  weekEndExclusive: string,
): Reservation[] {
  const weekStartMs = dateTimeToMs(weekStart, '00:00')
  const weekEndMs = dateTimeToMs(weekEndExclusive, '00:00')

  return reservations.filter(
    (reservation) =>
      reservation.resourceId === resourceId &&
      overlaps(
        weekStartMs,
        weekEndMs,
        Date.parse(reservation.startTime),
        Date.parse(reservation.endTime),
      ),
  )
}

/**
 * Suggests the first available booking slot for a resource.
 * Returns empty times if no slot is available on the chosen day.
 */
export function suggestSlot(
  reservations: Reservation[],
  resourceId: ResourceId,
  days: string[],
  now: number,
): BookingSlot {
  // Prefer today if visible; otherwise, use the first displayed day.
  const today = todayDate(now)
  const date = days.includes(today) ? today : days[0]

  // Search for an available slot within booking hours.
  for (
    let minutes = DAY_START_MINUTES;
    minutes + SLOT_MINUTES <= DAY_END_MINUTES;
    minutes += SLOT_MINUTES
  ) {
    const startTime = minutesToTime(minutes)
    const endTime = minutesToTime(minutes + SLOT_MINUTES)

    const startMs = dateTimeToMs(date, startTime)
    const endMs = dateTimeToMs(date, endTime)

    // Return the first future slot without a conflicting reservation.
    if (startMs >= now && !findConflict(reservations, resourceId, startMs, endMs)) {
      return { date, startTime, endTime }
    }
  }

  return { date, startTime: '', endTime: '' }
}

/** Validates a booking draft and builds the API request if valid. */
export function validateDraft(
  draft: BookingDraft,
  reservations: Reservation[],
  validResourceIds: ResourceId[],
  now: number,
): DraftValidation {
  const fieldErrors: FieldErrors = {}
  const employeeName = draft.employeeName.trim()

  // Validate required fields.
  if (!validResourceIds.includes(draft.resourceId)) {
    fieldErrors.resourceId = 'Choose a resource.'
  }

  if (!employeeName) {
    fieldErrors.employeeName = 'Enter your name.'
  }

  // Validate the booking date.
  if (!isValidDate(draft.date)) {
    fieldErrors.date = 'Choose a date.'
  } else if (!isWeekday(draft.date)) {
    fieldErrors.date = 'Bookings are available Monday to Friday.'
  }

  // Validate the booking times.
  if (!draft.startTime) {
    fieldErrors.startTime = 'Choose a start time.'
  }

  if (!draft.endTime) {
    fieldErrors.endTime = 'Choose an end time.'
  }

  if (draft.startTime && draft.endTime) {
    const startMinutes = timeToMinutes(draft.startTime)
    const endMinutes = timeToMinutes(draft.endTime)

    if (endMinutes <= startMinutes) {
      fieldErrors.endTime = 'End time must be after the start time.'
    } else if (
      startMinutes < DAY_START_MINUTES ||
      endMinutes > DAY_END_MINUTES
    ) {
      fieldErrors.startTime = 'Bookings are available 8 AM to 5 PM.'
    }
  }

  // Stop if the date or times are invalid.
  if (fieldErrors.date || fieldErrors.startTime || fieldErrors.endTime) {
    return { fieldErrors }
  }

  const startMs = dateTimeToMs(draft.date, draft.startTime)
  const endMs = dateTimeToMs(draft.date, draft.endTime)

  // Prevent bookings in the past.
  if (startMs < now) {
    fieldErrors.startTime = 'Start time cannot be in the past.'
  }

  // Stop if any field validation has failed.
  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors }
  }

  // Check whether the resource is available.
  const conflict = findConflict(
    reservations,
    draft.resourceId,
    startMs,
    endMs,
  )

  if (conflict) {
    return { fieldErrors, conflict }
  }

  // Build the request using UTC ISO timestamps.
  return {
    fieldErrors,
    request: {
      resourceId: draft.resourceId,
      employeeName,
      startTime: new Date(startMs).toISOString(),
      endTime: new Date(endMs).toISOString(),
    },
  }
}