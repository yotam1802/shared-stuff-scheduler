import type {
  CreateReservationRequest,
  Reservation,
  Resource,
  ResourceId,
} from '../types/booking'

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5000'

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }

  get isConflict() {
    return this.status === 409
  }
}

export const CONFLICT_MESSAGE = 'This time slot is no longer available. Please choose another time.'

/** Sends an HTTP request and handles API errors. */
async function request(path: string, init?: RequestInit): Promise<Response> {
  let response: Response
  try {
    response = await fetch(`${BASE_URL}${path}`, init)
  } catch {
    throw new ApiError(0, "Couldn't reach the server. Please check your connection and try again.")
  }

  if (!response.ok) {
    // Use the backend's error message when available.
    const problem = await response.json().catch(() => null)
    const message = typeof problem?.detail === 'string' ? problem.detail : 'Something went wrong. Please try again.'
    throw new ApiError(response.status, message)
  }

  return response
}

export const bookingApi = {
  async getResources(): Promise<Resource[]> {
    const response = await request('/api/resources')
    return response.json()
  },

  // The backend only supports per-resource queries (resourceId is required).
  async getReservations(resourceId: ResourceId): Promise<Reservation[]> {
    const response = await request(`/api/reservations?resourceId=${resourceId}`)
    return response.json()
  },

  async createReservation(body: CreateReservationRequest): Promise<void> {
    await request('/api/reservations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
  },
}
