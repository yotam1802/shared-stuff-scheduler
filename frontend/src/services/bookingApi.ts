import type {
  Asset,
  CreateReservationRequest,
  Employee,
  EmployeeId,
  Reservation,
  ReservationId,
  Resource,
  ResourceId,
} from '../types/booking'

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5080'

/** Resolves an asset image path returned by the API to a full URL. */
export const assetImageUrl = (path: string) => `${BASE_URL}${path}`

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }

  get isNotFound() {
    return this.status === 404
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

  async getEmployees(): Promise<Employee[]> {
    const response = await request('/api/employees')
    return response.json()
  },

  async getAssets(): Promise<Asset[]> {
    const response = await request('/api/assets')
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

  // The selected mock employee is sent as X-Employee-Id to simulate the current user.
  async cancelReservation(id: ReservationId, employeeId: EmployeeId): Promise<void> {
    await request(`/api/reservations/${id}`, {
      method: 'DELETE',
      headers: { 'X-Employee-Id': String(employeeId) },
    })
  },
}
