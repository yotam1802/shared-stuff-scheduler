import { useCallback, useEffect, useState } from 'react'
import { ApiError, bookingApi } from '../services/bookingApi'
import type {
  CreateReservationRequest,
  EmployeeId,
  ReservationId,
  Reservation,
  Resource,
} from '../types/booking'

/** Loads reservations for all resources and manages booking creation. */
export function useReservations(resources: Resource[]) {
  const [reservations, setReservations] = useState<Reservation[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isCreating, setIsCreating] = useState(false)

  const fetchReservations = useCallback(async () => {
    try {
      // Fetch reservations for all resources in parallel.
      const reservationsByResource = await Promise.all(
        resources.map((resource) => bookingApi.getReservations(resource.id))
      )

      setReservations(reservationsByResource.flat())
      setError(null)
    } catch (error) {
      setError(
        error instanceof Error ? error.message : 'Could not load reservations.'
      )
    }
  }, [resources])

  // Fetch reservations once resources are available.
  useEffect(() => {
    if (resources.length > 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- State updates occur after await.
      fetchReservations()
    }
  }, [fetchReservations, resources.length])

  // Clear the error before retrying the request.
  function reload() {
    setError(null)
    return fetchReservations()
  }

  async function createReservation(request: CreateReservationRequest) {
    if (isCreating) {
      throw new Error('Another booking is already in progress.')
    }

    setIsCreating(true)

    try {
      await bookingApi.createReservation(request)
      await fetchReservations()
    } catch (error) {
      // Refresh availability if the server rejects an outdated booking.
      if (error instanceof ApiError && (error.isConflict || error.status === 404)) {
        await fetchReservations()
      }

      throw error
    } finally {
      setIsCreating(false)
    }
  }

  async function cancelReservation(id: ReservationId, employeeId: EmployeeId) {
    try {
      await bookingApi.cancelReservation(id, employeeId)
    } catch (error) {
      // The reservation may already be gone; refresh so the calendar is accurate.
      if (error instanceof ApiError && error.isNotFound) {
        await fetchReservations()
      }

      throw error
    }

    await fetchReservations()
  }

  // A null reservation list indicates that no successful fetch has occurred yet.
  const isLoading = reservations === null && error === null && resources.length > 0
  const isReady = reservations !== null && error === null

  return {
    items: reservations ?? [],
    isLoading,
    isReady,
    error,
    isCreating,
    reload,
    createReservation,
    cancelReservation,
  }
}