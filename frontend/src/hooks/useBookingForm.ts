import { useState, type SubmitEvent } from 'react'
import { ApiError, CONFLICT_MESSAGE } from '../services/bookingApi'
import type {
  BookingDraft,
  CreateReservationRequest,
  Reservation,
  Resource,
} from '../types/booking'
import { validateDraft } from '../utils/reservations'

interface Options {
  initialDraft: BookingDraft
  resources: Resource[]
  reservations: Reservation[]
  availabilityReady: boolean
  now: number
  onSubmit: (request: CreateReservationRequest) => Promise<void>
}

export function useBookingForm({ initialDraft, resources, reservations, availabilityReady, now, onSubmit }: Options) {
  const [draft, setDraft] = useState(initialDraft)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const validation = validateDraft(
    draft,
    reservations,
    resources.map((r) => r.id),
    now,
  )
  const isValid = availabilityReady && validation.request !== undefined

  // Update a draft field and clear any previous submission error.
  function updateField<K extends keyof BookingDraft>(field: K, value: BookingDraft[K]) {
    setSubmitError(null)
    setDraft((d) => ({ ...d, [field]: value }))
  }

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!validation.request || !isValid) return

    setSubmitError(null)

    try {
      await onSubmit(validation.request)
    } catch (err) {
      if (err instanceof ApiError && err.isConflict) {
        setSubmitError(CONFLICT_MESSAGE)
      } else {
        setSubmitError(err instanceof Error ? err.message : 'Could not create the booking.')
      }
    }
  }

  return {
    draft,
    updateField,
    fieldErrors: validation.fieldErrors,
    conflictingReservation: validation.conflict,
    isValid,
    submitError,
    handleSubmit,
  }
}
