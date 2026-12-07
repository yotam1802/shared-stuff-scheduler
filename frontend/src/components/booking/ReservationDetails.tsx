import { useState } from 'react'
import { AlertCircle } from 'lucide-react'
import type { Asset, Employee, Reservation } from '../../types/booking'
import { formatDuration } from '../../utils/calendarTime'
import { dateOf, formatClock, formatLongDate, minutesSinceMidnight, minutesToTime } from '../../utils/dates'
import { reservationPhase, type ReservationPhase } from '../../utils/reservations'
import { Avatar } from '../Avatar'
import { AssetImage } from '../AssetImage'

const PHASE_LABELS: Record<ReservationPhase, string> = {
  upcoming: 'Upcoming',
  'in-progress': 'In progress',
  completed: 'Completed',
}

interface Props {
  reservation: Reservation
  now: number
  asset: Asset
  resourceName: string
  currentEmployee: Employee | undefined // The simulated signed-in employee
  isCancelling: boolean
  error: string | null
  onCancelReservation: () => void
  onClose: () => void
}

const clockOf = (ms: number) => formatClock(minutesToTime(minutesSinceMidnight(ms)), true)

/** Read-only reservation details with an owner-only cancellation step. Rendered inside BookingModal. */
export function ReservationDetails({
  reservation,
  now,
  asset,
  resourceName,
  currentEmployee,
  isCancelling,
  error,
  onCancelReservation,
  onClose,
}: Props) {
  const [confirming, setConfirming] = useState(false)

  const startMs = Date.parse(reservation.startTime)
  const endMs = Date.parse(reservation.endTime)
  const isOwner = currentEmployee?.id === reservation.employeeId
  const phase = reservationPhase(reservation, now)
  // Only the owner can cancel, and only before the reservation starts.
  const canCancel = isOwner && phase === 'upcoming'

  return (
    <div className="drawer-body">
      <div className="asset-picker">
        <div className="asset-picker-trigger asset-static">
          <AssetImage asset={asset} width={64} fallbackName={resourceName} />
          <span className="asset-option-text">
            <span className="asset-model">{asset.modelName}</span>
            <span className="asset-tag">{asset.assetTag}</span>
          </span>
        </div>
      </div>

      <div className="rows">
        <div className="row">
          <span>Status</span>
          <span className={`status-pill status-${phase}`}>{PHASE_LABELS[phase]}</span>
        </div>
        <div className="row">
          <span>Employee</span>
          <span className="row-value employee-value">
            <Avatar name={reservation.employeeName} />
            {reservation.employeeName}
          </span>
        </div>
        <div className="row">
          <span>Date</span>
          <span className="row-value">{formatLongDate(dateOf(startMs))}</span>
        </div>
        <div className="row">
          <span>From</span>
          <span className="row-value">{clockOf(startMs)}</span>
        </div>
        <div className="row">
          <span>To</span>
          <span className="row-value">{clockOf(endMs)}</span>
        </div>
        <div className="row">
          <span>Duration</span>
          <span className="row-value">{formatDuration((endMs - startMs) / 60_000)}</span>
        </div>
      </div>

      {error && (
        <p className="form-error" role="alert">
          <AlertCircle size={16} aria-hidden /> {error}
        </p>
      )}

      <div className="drawer-actions">
        {phase === 'upcoming' && !isOwner && (
          <p className="note" role="status">
            Only {reservation.employeeName} can cancel this reservation.
          </p>
        )}

        {canCancel && confirming && (
          <>
            <p className="confirm-text" role="alertdialog" aria-live="polite">
              Cancel this reservation? This can’t be undone.
            </p>
            <button
              type="button"
              className="btn btn-danger btn-block"
              data-autofocus
              disabled={isCancelling}
              onClick={onCancelReservation}
            >
              {isCancelling ? 'Cancelling…' : 'Yes, cancel reservation'}
            </button>
            <button type="button" className="btn-text" disabled={isCancelling} onClick={() => setConfirming(false)}>
              Keep reservation
            </button>
          </>
        )}

        {canCancel && !confirming && (
          <>
            <button type="button" className="btn btn-danger-outline btn-block" onClick={() => setConfirming(true)}>
              Cancel reservation
            </button>
            <button type="button" className="btn-text" onClick={onClose}>
              Close
            </button>
          </>
        )}

        {!canCancel && (
          <button type="button" className="btn-text" onClick={onClose}>
            Close
          </button>
        )}
      </div>
    </div>
  )
}
