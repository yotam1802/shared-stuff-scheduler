import { AlertCircle, ChevronDown, Loader2 } from 'lucide-react'
import { useBookingForm } from '../../hooks/useBookingForm'
import type {
  Asset,
  BookingDraft,
  BookingRequest,
  Reservation,
  Resource,
} from '../../types/booking'
import {
  DAY_START_MINUTES,
  DAY_END_MINUTES,
  SLOT_MINUTES,
  formatDuration,
} from '../../utils/calendarTime'
import {
  dateTimeToMs,
  formatClock,
  formatLongDate,
  formatTimeRange,
  isValidDate,
  minutesToTime,
  timeToMinutes,
} from '../../utils/dates'
import { findConflict } from '../../utils/reservations'
import { Avatar } from '../Avatar'
import { DatePicker } from '../DatePicker'
import { AssetPicker } from './AssetPicker'
import { ResourceSummary } from './ResourceSummary'

const START_OPTIONS: string[] = []
const END_OPTIONS: string[] = []

// Generate start and end time options in 30-minute intervals.
for (
  let minutes = DAY_START_MINUTES;
  minutes < DAY_END_MINUTES;
  minutes += SLOT_MINUTES
) {
  START_OPTIONS.push(minutesToTime(minutes))
  END_OPTIONS.push(minutesToTime(minutes + SLOT_MINUTES))
}

interface Props {
  initialDraft: BookingDraft
  employeeName: string // The selected mock employee the booking is made for
  resources: Resource[]
  assets: Asset[]
  reservations: Reservation[]
  availabilityReady: boolean
  now: number
  availabilityError: string | null
  isSubmitting: boolean
  onSubmit: (request: BookingRequest) => Promise<void>
  onRetryAvailability: () => void
  onCancel: () => void
}

export function BookingForm({
  initialDraft,
  employeeName,
  resources,
  assets,
  reservations,
  availabilityReady,
  now,
  availabilityError,
  isSubmitting,
  onSubmit,
  onRetryAvailability,
  onCancel,
}: Props) {
  const {
    draft,
    updateField,
    fieldErrors,
    conflictingReservation,
    isValid,
    submitError,
    handleSubmit,
  } = useBookingForm({
    initialDraft,
    assets,
    reservations,
    availabilityReady,
    now,
    onSubmit,
  })

  const selectedAsset = assets.find((asset) => asset.id === draft.assetId)
  const selectedResource = resources.find(
    (resource) => resource.id === selectedAsset?.resourceId,
  )
  const categoryAssets = assets.filter(
    (asset) => asset.resourceId === selectedAsset?.resourceId,
  )

  const scheduleError =
    fieldErrors.date ??
    fieldErrors.startTime ??
    fieldErrors.endTime

  let availabilityStatus: {
    tone: 'ok' | 'bad' | 'pending'
    text: string
  }

  if (scheduleError) {
    availabilityStatus = {
      tone: 'bad',
      text: scheduleError,
    }
  } else if (availabilityError) {
    availabilityStatus = {
      tone: 'bad',
      text: `Couldn't check availability: ${availabilityError}`,
    }
  } else if (!availabilityReady) {
    availabilityStatus = {
      tone: 'pending',
      text: 'Checking availability…',
    }
  } else if (conflictingReservation) {
    const timeRange = formatTimeRange(
      Date.parse(conflictingReservation.startTime),
      Date.parse(conflictingReservation.endTime),
    )

    availabilityStatus = {
      tone: 'bad',
      text: `Already reserved ${timeRange} by ${conflictingReservation.employeeName}.`,
    }
  } else {
    availabilityStatus = {
      tone: 'ok',
      text: 'Available for this time slot',
    }
  }

  const durationMinutes =
    draft.startTime && draft.endTime
      ? timeToMinutes(draft.endTime) - timeToMinutes(draft.startTime)
      : 0

  // Assets already reserved for the chosen time, shown in the asset picker.
  const bookedIds = new Set<number>()
  if (isValidDate(draft.date) && draft.startTime && draft.endTime) {
    const startMs = dateTimeToMs(draft.date, draft.startTime)
    const endMs = dateTimeToMs(draft.date, draft.endTime)

    for (const asset of categoryAssets) {
      if (endMs > startMs && findConflict(reservations, asset.id, startMs, endMs)) {
        bookedIds.add(asset.id)
      }
    }
  }

  return (
    <form className="drawer-body" onSubmit={handleSubmit} noValidate>
      <ResourceSummary resourceName={selectedResource?.name ?? 'Resource'}>
        <DatePicker
          className="summary-date"
          value={draft.date}
          label="Date"
          onChange={(date) => updateField('date', date)}
        >
          <span>
            {isValidDate(draft.date)
              ? formatLongDate(draft.date)
              : 'Choose a date'}
          </span>
          <ChevronDown size={14} aria-hidden />
        </DatePicker>
      </ResourceSummary>

      <AssetPicker
        assets={categoryAssets}
        resourceName={selectedResource?.name ?? ''}
        selectedId={draft.assetId}
        bookedIds={bookedIds}
        onChange={(id) => updateField('assetId', id)}
      />

      <div className="rows">
        <div className="row">
          <label htmlFor="bk-start">From</label>

          <span className="inline-select">
            <select
              id="bk-start"
              value={draft.startTime}
              aria-invalid={Boolean(fieldErrors.startTime)}
              aria-describedby="bk-note"
              onChange={(event) => updateField('startTime', event.target.value)}
            >
              <option value="" disabled>
                Select
              </option>

              {START_OPTIONS.map((time) => (
                <option key={time} value={time}>
                  {formatClock(time, true)}
                </option>
              ))}
            </select>

            <ChevronDown size={14} aria-hidden />
          </span>
        </div>

        <div className="row">
          <label htmlFor="bk-end">To</label>

          <span className="inline-select">
            <select
              id="bk-end"
              value={draft.endTime}
              aria-invalid={Boolean(fieldErrors.endTime)}
              aria-describedby="bk-note"
              onChange={(event) => updateField('endTime', event.target.value)}
            >
              <option value="" disabled>
                Select
              </option>

              {END_OPTIONS.map((time) => (
                <option key={time} value={time}>
                  {formatClock(time, true)}
                </option>
              ))}
            </select>

            <ChevronDown size={14} aria-hidden />
          </span>
        </div>

        <div className="row">
          <span>Booking as</span>
          <span className="row-value employee-value">
            <Avatar name={employeeName} />
            {employeeName}
          </span>
        </div>

        <div className="row">
          <span>Duration</span>
          <span className="row-value">
            {durationMinutes > 0 ? formatDuration(durationMinutes) : '—'}
          </span>
        </div>
      </div>

      <p
        id="bk-note"
        className={`note note-${availabilityStatus.tone}`}
        role="status"
      >
        {availabilityStatus.tone === 'bad' && (
          <AlertCircle size={16} aria-hidden />
        )}

        {availabilityStatus.tone === 'pending' && (
          <Loader2 size={16} className="spin" aria-hidden />
        )}

        <span
          className={availabilityStatus.tone === 'ok' ? 'sr-only' : undefined}
        >
          {availabilityStatus.text}
        </span>

        {availabilityError && !scheduleError && (
          <button
            type="button"
            className="link-button"
            onClick={onRetryAvailability}
          >
            Retry
          </button>
        )}
      </p>

      {submitError && (
        <p className="form-error" role="alert">
          <AlertCircle size={16} aria-hidden /> {submitError}
        </p>
      )}

      <div className="drawer-actions">
        <button
          type="submit"
          className="btn btn-primary btn-block"
          disabled={!isValid || isSubmitting}
        >
          {isSubmitting ? 'Booking…' : 'Confirm booking'}
        </button>

        <button
          type="button"
          className="btn-text"
          disabled={isSubmitting}
          onClick={onCancel}
        >
          Cancel
        </button>
      </div>
    </form>
  )
}