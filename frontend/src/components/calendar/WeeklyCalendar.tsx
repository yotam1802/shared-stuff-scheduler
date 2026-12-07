import type { CSSProperties } from 'react'
import { useDragSelection } from '../../hooks/useDragSelection'
import type { Asset, BookingSlot, Reservation } from '../../types/booking'
import {
  DAY_END_MINUTES,
  DAY_START_MINUTES,
  HOUR_HEIGHT_PX,
  SLOT_MINUTES,
  VISIBLE_MINUTES,
  minutesToPercent,
} from '../../utils/calendarTime'
import {
  DAY_END_HOUR,
  DAY_START_HOUR,
  formatDayNumber,
  formatHourLabel,
  formatWeekday,
  minutesSinceMidnight,
  minutesToTime,
  todayDate,
  dateTimeToMs,
  formatClock,
} from '../../utils/dates'
import { layoutOverlaps } from '../../utils/reservations'
import { ReservationCard } from './ReservationCard'

// Generate hourly labels based on the calendar's operating hours.
const HOURS = Array.from(
  { length: DAY_END_HOUR - DAY_START_HOUR },
  (_, index) => DAY_START_HOUR + index,
)

interface Props {
  resourceName: string
  days: string[]
  assets: Asset[]
  reservations: Reservation[] // Already filtered to the visible assets.
  now: number
  onSelectSlot: (slot: BookingSlot) => void
  onSelectReservation: (reservation: Reservation) => void
}

export function WeeklyCalendar({ resourceName, days, assets, reservations, now, onSelectSlot, onSelectReservation }: Props) {
  const { selection, columnProps } = useDragSelection(now, onSelectSlot)

  const today = todayDate(now)
  const assetsById = new Map(assets.map((asset) => [asset.id, asset]))
  const currentMinutes = minutesSinceMidnight(now)

  // Only show the current time indicator during booking hours.
  const isCurrentTimeVisible =
    currentMinutes >= DAY_START_MINUTES &&
    currentMinutes < DAY_END_MINUTES

  // Configure the calendar grid dimensions through CSS variables.
  const gridStyle = {
    '--hour': `${HOUR_HEIGHT_PX}px`,
    '--hours': HOURS.length,
  } as CSSProperties

  return (
    <section className="calendar" aria-label={`${resourceName} weekly calendar`}>
      <div className="calendar-scroll">
        <div className="calendar-grid" style={gridStyle}>
          <div className="calendar-corner" />

          {days.map((day) => (
            <div key={day} className={`day-header${day === today ? ' today' : ''}`}>
              <span className="day-weekday">{formatWeekday(day)}</span>
              <strong
                className="day-number"
                aria-current={day === today ? 'date' : undefined}
              >
                {formatDayNumber(day)}
              </strong>
            </div>
          ))}

          <div className="time-column">
            {HOURS.map((hour) => (
              <div key={hour} className="time-label">
                <span>{formatHourLabel(hour)}</span>
              </div>
            ))}
          </div>

          {days.map((day) => {
            const isToday = day === today

            const windowStart = dateTimeToMs(day, minutesToTime(DAY_START_MINUTES))
            const windowEnd = dateTimeToMs(day, minutesToTime(DAY_END_MINUTES))

            // Calculate how much of the displayed day has passed.
            const elapsedRatio = (now - windowStart) / (windowEnd - windowStart)
            const elapsedPercent = Math.min(Math.max(elapsedRatio, 0), 1) * 100

            // Limit reservations to the displayed booking hours and skip those outside the day.
            const dayReservations = reservations
              .map((reservation) => ({
                reservation,
                visibleStart: Math.max(Date.parse(reservation.startTime), windowStart),
                visibleEnd: Math.min(Date.parse(reservation.endTime), windowEnd),
              }))
              .filter(({ visibleStart, visibleEnd }) => visibleEnd > visibleStart)

            const layout = layoutOverlaps(dayReservations.map(({ reservation }) => reservation))

            return (
              <div
                key={day}
                className={`day-column${isToday ? ' today' : ''}`}
                {...columnProps(day)}
              >
                {elapsedPercent > 0 && (
                  <div
                    className="elapsed"
                    style={{ height: `${elapsedPercent}%` }}
                    aria-hidden
                  />
                )}

                {selection?.date === day && (
                  <div
                    className="drag-selection"
                    style={{
                      top: `${((selection.startSlot * SLOT_MINUTES) / VISIBLE_MINUTES) * 100}%`,
                      height: `${(((selection.endSlot - selection.startSlot) * SLOT_MINUTES) / VISIBLE_MINUTES) * 100}%`,
                    }}
                    aria-hidden
                  >
                    {formatClock(minutesToTime(DAY_START_MINUTES + selection.startSlot * SLOT_MINUTES))} –{' '}
                    {formatClock(minutesToTime(DAY_START_MINUTES + selection.endSlot * SLOT_MINUTES))}
                  </div>
                )}

                {dayReservations.map(({ reservation, visibleStart, visibleEnd }) => {
                  const asset = assetsById.get(reservation.assetId)
                  if (!asset) return null

                  // Calculate the reservation's position and visible duration.
                  const startOffsetMinutes = (visibleStart - windowStart) / 60_000
                  const durationMinutes = (visibleEnd - visibleStart) / 60_000

                  const topPercent = (startOffsetMinutes / VISIBLE_MINUTES) * 100
                  const heightPercent = (durationMinutes / VISIBLE_MINUTES) * 100

                  // Overlapping reservations for different assets sit side by side.
                  const { lane, lanes, span } = layout.get(reservation.id) ?? { lane: 0, lanes: 1, span: 1 }

                  return (
                    <ReservationCard
                      key={reservation.id}
                      reservation={reservation}
                      asset={asset}
                      top={topPercent}
                      height={heightPercent}
                      heightMinutes={durationMinutes}
                      lane={lane}
                      lanes={lanes}
                      span={span}
                      onSelect={onSelectReservation}
                    />
                  )
                })}

                {isToday && isCurrentTimeVisible && (
                  <div
                    className="now-indicator"
                    style={{ top: `${minutesToPercent(currentMinutes)}%` }}
                    aria-hidden
                  />
                )}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}