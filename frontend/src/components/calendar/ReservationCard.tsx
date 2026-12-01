import type { Reservation } from '../../types/booking'
import { HOUR_HEIGHT_PX } from '../../utils/calendarTime'
import { formatLongDate, dateOf, formatTimeRange } from '../../utils/dates'

const COMPACT_HEIGHT_THRESHOLD_PX = 40

interface Props {
  reservation: Reservation
  top: number // Percentage
  height: number // Percentage
  heightMinutes: number
}

export function ReservationCard({ reservation, top, height, heightMinutes }: Props) {
  const startMs = Date.parse(reservation.startTime)
  const endMs = Date.parse(reservation.endTime)
  const timeRange = formatTimeRange(startMs, endMs)

  // Use a compact layout when the reservation card has limited vertical space.
  const heightPx = (heightMinutes / 60) * HOUR_HEIGHT_PX
  const isCompact = heightPx < COMPACT_HEIGHT_THRESHOLD_PX

  return (
    <div
      className={`reservation-card${isCompact ? ' compact' : ''}`}
      style={{
        top: `${top}%`,
        height: `calc(${height}% - var(--card-gap))`,
      }}
      title={`${reservation.employeeName}, ${timeRange}`}
    >
      <span className="sr-only">
        Booked by {reservation.employeeName}, {formatLongDate(dateOf(startMs))}, {timeRange}
      </span>

      <span className="reservation-name" aria-hidden>
        {reservation.employeeName}
      </span>

      <span className="reservation-time" aria-hidden>
        {timeRange}
      </span>
    </div>
  )
}