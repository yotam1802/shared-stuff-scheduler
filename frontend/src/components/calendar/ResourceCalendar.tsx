import { Plus } from 'lucide-react'
import type { Reservation, Resource, ResourceId } from '../../types/booking'
import { ResourceSelector } from '../ResourceSelector'
import { WeeklyCalendar } from './WeeklyCalendar'

interface ResourcesState {
  items: Resource[]
  selectedResource: Resource | undefined
  selectedResourceId: ResourceId | null
  selectResource: (id: ResourceId) => void
  isLoading: boolean
  error: string | null
  reload: () => void
}

interface ReservationsState {
  isLoading: boolean
  isReady: boolean
  error: string | null
  reload: () => void
}

interface Props {
  resources: ResourcesState
  reservations: ReservationsState
  visibleReservations: Reservation[] // Already filtered to the selected resource and week.
  days: string[]
  now: number
  onNewBooking: () => void
}

export function ResourceCalendar({
  resources,
  reservations,
  visibleReservations,
  days,
  now,
  onNewBooking,
}: Props) {
  if (resources.isLoading) {
    return <p className="state-message">Loading resources…</p>
  }

  if (resources.error) {
    return (
      <RetryableError
        message={resources.error}
        onRetry={resources.reload}
      />
    )
  }

  if (resources.items.length === 0) {
    return <p className="state-message">No resources available.</p>
  }

  const { selectedResourceId } = resources

  const canCreateBooking =
    reservations.isReady && selectedResourceId !== null

  return (
    <>
      <div className="tabs-row">
        <ResourceSelector
          resources={resources.items}
          selectedId={selectedResourceId}
          onSelect={resources.selectResource}
        />

        <button
          type="button"
          className="btn btn-primary"
          onClick={onNewBooking}
          disabled={!canCreateBooking}
        >
          <Plus size={18} aria-hidden /> New booking
        </button>
      </div>

      {reservations.error && (
        <RetryableError
          message={`Couldn’t load reservations: ${reservations.error}`}
          onRetry={reservations.reload}
        />
      )}

      {reservations.isLoading && (
        <p className="state-message">Loading reservations…</p>
      )}

      {reservations.isReady && (
        <WeeklyCalendar
          resourceName={resources.selectedResource?.name ?? ''}
          days={days}
          reservations={visibleReservations}
          now={now}
        />
      )}
    </>
  )
}

function RetryableError({
  message,
  onRetry,
}: {
  message: string
  onRetry: () => void
}) {
  return (
    <div className="state-message error" role="alert">
      <p>{message}</p>

      <button
        type="button"
        className="btn btn-secondary"
        onClick={onRetry}
      >
        Retry
      </button>
    </div>
  )
}