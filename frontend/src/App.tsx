import { useCallback, useState } from 'react'
import { CalendarDays } from 'lucide-react'
import { BookingModal } from './components/booking/BookingModal'
import { BookingForm } from './components/booking/BookingForm'
import { CalendarToolbar } from './components/calendar/CalendarToolbar'
import { ResourceCalendar } from './components/calendar/ResourceCalendar'
import { ReservationDetails } from './components/booking/ReservationDetails'
import { EmployeePicker } from './components/EmployeePicker'
import { Toast } from './components/Toast'
import { useCalendar } from './hooks/useCalendar'
import { useEmployees } from './hooks/useEmployees'
import { useReservations } from './hooks/useReservations'
import { useResources } from './hooks/useResources'
import type { AssetId, BookingDraft, BookingRequest, BookingSlot, Reservation, ToastState } from './types/booking'
import { dateOf, dateTimeToMs } from './utils/dates'
import { firstAvailableAsset, reservationsInWeek, suggestSlot } from './utils/reservations'
import { useTime } from './hooks/useTime'

function App() {
  const resources = useResources()
  const reservations = useReservations(resources.items)
  const employees = useEmployees()
  const calendar = useCalendar()
  const now = useTime()

  const [initialDraft, setInitialDraft] = useState<BookingDraft | null>(null)
  const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null)
  const [isCancelling, setIsCancelling] = useState(false)
  const [cancelError, setCancelError] = useState<string | null>(null)
  const [toast, setToast] = useState<ToastState | null>(null)
  const dismissToast = useCallback(() => setToast(null), [])

  const visibleAssetIds = resources.visibleAssets.map((asset) => asset.id)

  // filter reservations to the visible assets in the current week
  const visibleReservations = reservationsInWeek(
    reservations.items,
    visibleAssetIds,
    calendar.weekStart,
    calendar.weekEndExclusive,
  )

  function openBookingForm(slot: BookingSlot, assetId: AssetId) {
    setInitialDraft({ assetId, ...slot })
  }

  function handleNewBooking() {
    if (visibleAssetIds.length === 0 || !employees.selected) return

    const { assetId, ...slot } = suggestSlot(reservations.items, visibleAssetIds, calendar.days, now)
    openBookingForm(slot, assetId)
  }

  // Prefill the booking with the first visible asset that is free for the dragged range.
  function handleSelectSlot(slot: BookingSlot) {
    if (!reservations.isReady || visibleAssetIds.length === 0 || !employees.selected) return

    const startMs = dateTimeToMs(slot.date, slot.startTime)
    const endMs = dateTimeToMs(slot.date, slot.endTime)
    const assetId =
      firstAvailableAsset(reservations.items, visibleAssetIds, startMs, endMs) ?? visibleAssetIds[0]

    openBookingForm(slot, assetId)
  }

  function closeBookingForm() {
    setInitialDraft(null)
  }

  async function handleSubmit(request: BookingRequest) {
    if (!employees.selected) throw new Error('Select an employee to book as.')

    await reservations.createReservation({ ...request, employeeId: employees.selected.id })

    // Show the booked asset's category and make sure its reservation is visible.
    const bookedAsset = resources.allAssets.find((asset) => asset.id === request.assetId)
    if (bookedAsset) {
      resources.selectResource(bookedAsset.resourceId)
      resources.showAsset(bookedAsset.id)
    }
    calendar.goToDate(dateOf(Date.parse(request.startTime)))

    closeBookingForm()
    setToast({ kind: 'success', message: 'Booking confirmed' })
  }

  function openDetails(reservation: Reservation) {
    setCancelError(null)
    setSelectedReservation(reservation)
  }

  function closeDetails() {
    setSelectedReservation(null)
  }

  async function handleCancelReservation() {
    if (!selectedReservation || !employees.selected) return

    setIsCancelling(true)
    setCancelError(null)

    try {
      await reservations.cancelReservation(selectedReservation.id, employees.selected.id)
      closeDetails()
      setToast({ kind: 'success', message: 'Reservation cancelled' })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Could not cancel the reservation.'
      setCancelError(message)
      setToast({ kind: 'error', message })
    } finally {
      setIsCancelling(false)
    }
  }

  // The reservation may disappear after a refresh (e.g. already cancelled).
  const detailsReservation =
    selectedReservation && reservations.items.find((r) => r.id === selectedReservation.id)
  const detailsAsset = detailsReservation
    ? resources.allAssets.find((asset) => asset.id === detailsReservation.assetId)
    : undefined
  const detailsResourceName = resources.items.find((r) => r.id === detailsReservation?.resourceId)?.name ?? ''

  return (
    <div className="page">
      <header className="app-header">
        <div className="brand">
          <CalendarDays size={20} strokeWidth={1.75} aria-hidden />
          <span>Shared Stuff Scheduler</span>
        </div>

        <EmployeePicker
          employees={employees.items}
          selected={employees.selected}
          onSelect={employees.select}
        />
      </header>

      <main>
        <CalendarToolbar
          weekStart={calendar.weekStart}
          weekLabel={calendar.weekLabel}
          weekYear={calendar.weekYear}
          onPreviousWeek={calendar.previousWeek}
          onNextWeek={calendar.nextWeek}
          onToday={calendar.goToToday}
          onGoToDate={calendar.goToDate}
        />

        <ResourceCalendar
          resources={resources}
          reservations={reservations}
          visibleReservations={visibleReservations}
          days={calendar.days}
          now={now}
          onNewBooking={handleNewBooking}
          onSelectSlot={handleSelectSlot}
          onSelectReservation={openDetails}
        />
      </main>

      <BookingModal open={initialDraft !== null} title="Book a resource" busy={reservations.isCreating} onClose={closeBookingForm}>
        {initialDraft && (
          <BookingForm
            initialDraft={initialDraft}
            employeeName={employees.selected?.name ?? ''}
            resources={resources.items}
            assets={resources.allAssets}
            reservations={reservations.items}
            availabilityReady={reservations.isReady}
            now={now}
            availabilityError={reservations.error}
            isSubmitting={reservations.isCreating}
            onSubmit={handleSubmit}
            onRetryAvailability={reservations.reload}
            onCancel={closeBookingForm}
          />
        )}
      </BookingModal>

      <BookingModal
        open={detailsReservation !== undefined && detailsReservation !== null && detailsAsset !== undefined}
        title="Reservation details"
        busy={isCancelling}
        onClose={closeDetails}
      >
        {detailsReservation && detailsAsset && (
          <ReservationDetails
            key={detailsReservation.id}
            reservation={detailsReservation}
            now={now}
            asset={detailsAsset}
            resourceName={detailsResourceName}
            currentEmployee={employees.selected}
            isCancelling={isCancelling}
            error={cancelError}
            onCancelReservation={handleCancelReservation}
            onClose={closeDetails}
          />
        )}
      </BookingModal>

      <Toast toast={toast} onDismiss={dismissToast} />
    </div>
  )
}

export default App
