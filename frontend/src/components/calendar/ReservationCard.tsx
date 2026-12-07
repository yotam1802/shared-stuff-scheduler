import { useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import type { Asset, Reservation } from '../../types/booking'
import { HOUR_HEIGHT_PX, formatDuration } from '../../utils/calendarTime'
import {
  dateOf,
  formatLongDate,
  formatShortTimeRange,
  formatTimeRange,
  shortenName,
} from '../../utils/dates'

// Below these heights the card drops detail so text never gets clipped.
const COMPACT_HEIGHT_THRESHOLD_PX = 40 // Single row (30 minutes)
const FULL_HEIGHT_THRESHOLD_PX = 64 // Name, asset and time on separate lines

const TOOLTIP_GAP_PX = 8
const TOOLTIP_WIDTH_PX = 240

interface Props {
  reservation: Reservation
  asset: Asset
  top: number // Percentage
  height: number // Percentage
  heightMinutes: number
  lane: number // Side-by-side position among overlapping reservations
  lanes: number
  span: number // Lanes the card spans
  onSelect: (reservation: Reservation) => void
}

/** Renders text in a full and a short form; CSS container queries pick one by card width. */
function Responsive({ full, short }: { full: string; short: string }) {
  return (
    <>
      <span className="v-full">{full}</span>
      <span className="v-short">{short}</span>
    </>
  )
}

export function ReservationCard({
  reservation,
  asset,
  top,
  height,
  heightMinutes,
  lane,
  lanes,
  span,
  onSelect,
}: Props) {
  const cardRef = useRef<HTMLDivElement>(null)
  const [anchor, setAnchor] = useState<DOMRect | null>(null)

  const startMs = Date.parse(reservation.startTime)
  const endMs = Date.parse(reservation.endTime)
  const timeRange = formatTimeRange(startMs, endMs)
  const shortTimeRange = formatShortTimeRange(startMs, endMs)
  const assetLabel = `${asset.modelName} · ${asset.assetTag}`

  // Use fewer lines when the reservation card has limited vertical space.
  const heightPx = (heightMinutes / 60) * HOUR_HEIGHT_PX
  const isCompact = heightPx < COMPACT_HEIGHT_THRESHOLD_PX
  const isFull = heightPx >= FULL_HEIGHT_THRESHOLD_PX
  const sizeClass = isCompact ? ' compact' : isFull ? '' : ' medium'

  const showTooltip = () => {
    if (cardRef.current) setAnchor(cardRef.current.getBoundingClientRect())
  }

  const hideTooltip = () => setAnchor(null)

  return (
    <>
      <div
        ref={cardRef}
        className={`reservation-card${sizeClass}`}
        style={
          {
            top: `${top}%`,
            height: `calc(${height}% - var(--card-gap))`,
            '--asset-color': asset.color,
            '--lane': lane,
            '--lanes': lanes,
            '--span': span,
          } as CSSProperties
        }
        tabIndex={0}
        role="button"
        aria-label={`Booked by ${reservation.employeeName}, ${assetLabel}, ${formatLongDate(dateOf(startMs))}, ${timeRange}`}
        onMouseEnter={showTooltip}
        onMouseLeave={hideTooltip}
        onFocus={showTooltip}
        onBlur={hideTooltip}
        onClick={() => {
          hideTooltip()
          onSelect(reservation)
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            hideTooltip()
            onSelect(reservation)
          }
        }}
      >
        <span className="reservation-name" aria-hidden>
          <Responsive full={reservation.employeeName} short={shortenName(reservation.employeeName)} />
        </span>

        {isFull && (
          <span className="reservation-asset" aria-hidden>
            <span className="asset-model-name">{asset.modelName} · </span>
            {asset.assetTag}
          </span>
        )}

        <span className="reservation-time" aria-hidden>
          {!isFull && <span className="asset-tag-inline">{asset.assetTag} · </span>}
          <span className="time-part">
            <Responsive full={timeRange} short={shortTimeRange} />
          </span>
        </span>
      </div>

      {anchor && (
        <ReservationTooltip
          anchor={anchor}
          reservation={reservation}
          asset={asset}
          date={formatLongDate(dateOf(startMs))}
          timeRange={timeRange}
          duration={formatDuration((endMs - startMs) / 60_000)}
        />
      )}
    </>
  )
}

interface TooltipProps {
  anchor: DOMRect
  reservation: Reservation
  asset: Asset
  date: string
  timeRange: string
  duration: string
}

/** Shows complete reservation details beside the card. */
function ReservationTooltip({ anchor, reservation, asset, date, timeRange, duration }: TooltipProps) {
  // Prefer the right of the card; flip left when there isn't room.
  const fitsRight = anchor.right + TOOLTIP_GAP_PX + TOOLTIP_WIDTH_PX <= window.innerWidth
  const left = fitsRight
    ? anchor.right + TOOLTIP_GAP_PX
    : Math.max(anchor.left - TOOLTIP_GAP_PX - TOOLTIP_WIDTH_PX, TOOLTIP_GAP_PX)
  const top = Math.max(TOOLTIP_GAP_PX, Math.min(anchor.top, window.innerHeight - 160))

  return createPortal(
    <div
      className="reservation-tooltip"
      role="tooltip"
      style={{ left, top, width: TOOLTIP_WIDTH_PX, '--asset-color': asset.color } as CSSProperties}
    >
      <p className="tooltip-title">{reservation.employeeName}</p>

      <p className="tooltip-asset">
        <span className="asset-dot" aria-hidden />
        {asset.modelName} · {asset.assetTag}
      </p>

      <p className="tooltip-detail">{date}</p>
      <p className="tooltip-detail">
        {timeRange} ({duration})
      </p>
    </div>,
    document.body,
  )
}
