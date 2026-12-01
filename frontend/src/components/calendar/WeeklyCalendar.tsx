import type { CSSProperties } from 'react'
import type { Reservation } from '../../types/booking'
import {
  DAY_END_MINUTES,
  DAY_START_MINUTES,
  HOUR_HEIGHT_PX,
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
} from '../../utils/dates'
import { ReservationCard } from './ReservationCard'

// Generate hourly labels based on the calendar's operating hours.
const HOURS = Array.from(
  { length: DAY_END_HOUR - DAY_START_HOUR },
  (_, index) => DAY_START_HOUR + index,
)

interface Props {
  resourceName: string
  days: string[]
  reservations: Reservation[] // Already filtered to the selected resource.
  now: number
}

export function WeeklyCalendar({ resourceName, days, reservations, now }: Props) {
  const today = todayDate(now)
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

            return (
              <div key={day} className={`day-column${isToday ? ' today' : ''}`}>
                {elapsedPercent > 0 && (
                  <div
                    className="elapsed"
                    style={{ height: `${elapsedPercent}%` }}
                    aria-hidden
                  />
                )}

                {reservations.map((reservation) => {
                  // Limit the reservation to the displayed booking hours.
                  const visibleStart = Math.max(
                    Date.parse(reservation.startTime),
                    windowStart,
                  )

                  const visibleEnd = Math.min(
                    Date.parse(reservation.endTime),
                    windowEnd,
                  )

                  // Skip reservations outside the displayed day.
                  if (visibleEnd <= visibleStart) {
                    return null
                  }

                  // Calculate the reservation's position and visible duration.
                  const startOffsetMinutes = (visibleStart - windowStart) / 60_000
                  const durationMinutes = (visibleEnd - visibleStart) / 60_000

                  const topPercent = (startOffsetMinutes / VISIBLE_MINUTES) * 100
                  const heightPercent = (durationMinutes / VISIBLE_MINUTES) * 100

                  return (
                    <ReservationCard
                      key={reservation.id}
                      reservation={reservation}
                      top={topPercent}
                      height={heightPercent}
                      heightMinutes={durationMinutes}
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