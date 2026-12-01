import { useCallback, useState } from 'react'
import { CalendarDays } from 'lucide-react'
import { BookingModal } from './components/booking/BookingModal'
import { BookingForm } from './components/booking/BookingForm'
import { CalendarToolbar } from './components/calendar/CalendarToolbar'
import { ResourceCalendar } from './components/calendar/ResourceCalendar'
import { Toast } from './components/Toast'
import { useCalendar } from './hooks/useCalendar'
import { useReservations } from './hooks/useReservations'
import { useResources } from './hooks/useResources'
import type { BookingDraft, BookingSlot, CreateReservationRequest, ToastState } from './types/booking'
import { dateOf } from './utils/dates'
import { reservationsInWeek, suggestSlot } from './utils/reservations'
import { useTime } from './hooks/useTime'

function App() {
  const resources = useResources()
  const reservations = useReservations(resources.items)
  const calendar = useCalendar()
  const now = useTime()

  const [initialDraft, setInitialDraft] = useState<BookingDraft | null>(null)
  const [toast, setToast] = useState<ToastState | null>(null)
  const dismissToast = useCallback(() => setToast(null), [])

  // filter reservations to those in the current week
  const visibleReservations = reservationsInWeek(
    reservations.items,
    resources.selectedResourceId,
    calendar.weekStart,
    calendar.weekEndExclusive,
  )

  function openBookingForm(slot: BookingSlot) {
    if (resources.selectedResourceId === null) return
    setInitialDraft({ resourceId: resources.selectedResourceId, employeeName: '', ...slot })
  }

  function handleNewBooking() {
    if (resources.selectedResourceId === null) return
    
    openBookingForm(
      suggestSlot(visibleReservations, resources.selectedResourceId, calendar.days, now),
    )
  }

  function closeBookingForm() {
    setInitialDraft(null)
  }

  async function handleSubmit(request: CreateReservationRequest) {
    await reservations.createReservation(request)

    resources.selectResource(request.resourceId)
    calendar.goToDate(dateOf(Date.parse(request.startTime)))

    closeBookingForm()
    setToast({ kind: 'success', message: 'Booking confirmed' })
  }

  return (
    <div className="page">
      <header className="app-header">
        <div className="brand">
          <CalendarDays size={20} strokeWidth={1.75} aria-hidden />
          <span>Shared Stuff Scheduler</span>
        </div>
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
        />
      </main>

      <BookingModal open={initialDraft !== null} title="Book a resource" busy={reservations.isCreating} onClose={closeBookingForm}>
        {initialDraft && (
          <BookingForm
            initialDraft={initialDraft}
            resources={resources.items}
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

      <Toast toast={toast} onDismiss={dismissToast} />
    </div>
  )
}

export default App
