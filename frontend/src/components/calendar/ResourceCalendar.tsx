import { Plus } from 'lucide-react'
import type { Asset, AssetId, BookingSlot, Reservation, Resource, ResourceId } from '../../types/booking'
import { AssetFilter } from '../AssetFilter'
import { ResourceSelector } from '../ResourceSelector'
import { WeeklyCalendar } from './WeeklyCalendar'

interface ResourcesState {
  items: Resource[]
  allAssets: Asset[]
  assets: Asset[] // Assets of the selected resource
  visibleAssets: Asset[]
  toggleAsset: (id: AssetId) => void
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
  visibleReservations: Reservation[] // Already filtered to the visible assets and week.
  days: string[]
  now: number
  onNewBooking: () => void
  onSelectSlot: (slot: BookingSlot) => void
  onSelectReservation: (reservation: Reservation) => void
}

export function ResourceCalendar({
  resources,
  reservations,
  visibleReservations,
  days,
  now,
  onNewBooking,
  onSelectSlot,
  onSelectReservation,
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

      <AssetFilter
        assets={resources.assets}
        resourceName={resources.selectedResource?.name ?? ''}
        visibleIds={resources.visibleAssets.map((asset) => asset.id)}
        onToggle={resources.toggleAsset}
      />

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
          assets={resources.allAssets}
          reservations={visibleReservations}
          now={now}
          onSelectSlot={onSelectSlot}
          onSelectReservation={onSelectReservation}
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