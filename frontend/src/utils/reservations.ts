import type {
  AssetId,
  BookingDraft,
  BookingSlot,
  DraftValidation,
  FieldErrors,
  Reservation,
  ReservationId,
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

export type ReservationPhase = 'upcoming' | 'in-progress' | 'completed'

/** Whether a reservation has not started, is under way, or is over. */
export function reservationPhase(reservation: Reservation, now: number): ReservationPhase {
  if (now < Date.parse(reservation.startTime)) return 'upcoming'
  return now < Date.parse(reservation.endTime) ? 'in-progress' : 'completed'
}

/** Finds the first reservation for the asset that overlaps the given time range. */
export function findConflict(
  reservations: Reservation[],
  assetId: AssetId,
  startMs: number,
  endMs: number,
): Reservation | undefined {
  return reservations.find(
    (reservation) =>
      reservation.assetId === assetId &&
      overlaps(startMs, endMs, Date.parse(reservation.startTime), Date.parse(reservation.endTime)),
  )
}

/** Returns reservations for the visible assets that overlap the displayed week. */
export function reservationsInWeek(
  reservations: Reservation[],
  visibleAssetIds: AssetId[],
  weekStart: string,
  weekEndExclusive: string,
): Reservation[] {
  const weekStartMs = dateTimeToMs(weekStart, '00:00')
  const weekEndMs = dateTimeToMs(weekEndExclusive, '00:00')

  return reservations.filter(
    (reservation) =>
      visibleAssetIds.includes(reservation.assetId) &&
      overlaps(
        weekStartMs,
        weekEndMs,
        Date.parse(reservation.startTime),
        Date.parse(reservation.endTime),
      ),
  )
}

/** Returns the first asset without a reservation overlapping the given time range. */
export function firstAvailableAsset(
  reservations: Reservation[],
  assetIds: AssetId[],
  startMs: number,
  endMs: number,
): AssetId | undefined {
  return assetIds.find((assetId) => !findConflict(reservations, assetId, startMs, endMs))
}

/**
 * Suggests the first available booking slot across the given assets.
 * Returns empty times if no slot is available on the chosen day.
 */
export function suggestSlot(
  reservations: Reservation[],
  assetIds: AssetId[],
  days: string[],
  now: number,
): BookingSlot & { assetId: AssetId } {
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

    // Return the first future slot where some asset is free.
    if (startMs >= now) {
      const assetId = firstAvailableAsset(reservations, assetIds, startMs, endMs)
      if (assetId !== undefined) return { assetId, date, startTime, endTime }
    }
  }

  return { assetId: assetIds[0], date, startTime: '', endTime: '' }
}

export interface LaneLayout {
  lane: number
  lanes: number // Lanes in the overlap cluster
  span: number // Lanes the card occupies, expanding into unused space to its right
}

/**
 * Places overlapping reservations side by side.
 * Reservations that overlap, directly or through a chain, share the same lane count,
 * and each card widens into following lanes that no overlapping reservation uses.
 */
export function layoutOverlaps(reservations: Reservation[]): Map<ReservationId, LaneLayout> {
  const sorted = reservations
    .map((reservation) => ({
      id: reservation.id,
      start: Date.parse(reservation.startTime),
      end: Date.parse(reservation.endTime),
    }))
    .sort((a, b) => a.start - b.start || a.end - b.end)

  type Item = (typeof sorted)[number] & { lane: number }

  const layout = new Map<ReservationId, LaneLayout>()
  let cluster: Item[] = []
  let laneEnds: number[] = []

  const flush = () => {
    const lanes = laneEnds.length

    for (const item of cluster) {
      // Expand rightwards until a lane holds a reservation overlapping this one.
      let span = 1
      while (
        item.lane + span < lanes &&
        !cluster.some(
          (other) =>
            other.lane === item.lane + span && overlaps(item.start, item.end, other.start, other.end),
        )
      ) {
        span++
      }

      layout.set(item.id, { lane: item.lane, lanes, span })
    }

    cluster = []
    laneEnds = []
  }

  for (const item of sorted) {
    // A gap after every lane ends a cluster of overlapping reservations.
    if (laneEnds.length > 0 && laneEnds.every((end) => end <= item.start)) flush()

    let lane = laneEnds.findIndex((end) => end <= item.start)
    if (lane === -1) lane = laneEnds.length

    laneEnds[lane] = item.end
    cluster.push({ ...item, lane })
  }

  flush()
  return layout
}

/** Validates a booking draft and builds the API request if valid. */
export function validateDraft(
  draft: BookingDraft,
  reservations: Reservation[],
  validAssetIds: AssetId[],
  now: number,
): DraftValidation {
  const fieldErrors: FieldErrors = {}

  // Validate required fields.
  if (!validAssetIds.includes(draft.assetId)) {
    fieldErrors.assetId = 'Choose an asset.'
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

  // Check whether the asset is available.
  const conflict = findConflict(
    reservations,
    draft.assetId,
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
      assetId: draft.assetId,
      startTime: new Date(startMs).toISOString(),
      endTime: new Date(endMs).toISOString(),
    },
  }
}