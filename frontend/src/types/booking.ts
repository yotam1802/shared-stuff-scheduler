export type ResourceId = number
export type AssetId = number
export type ReservationId = number
export type EmployeeId = number

/** A mock employee; the selected one simulates the signed-in user (no authentication). */
export interface Employee {
  id: EmployeeId
  name: string
}

export interface Resource {
  id: ResourceId
  name: string
}

/** An individual bookable item that belongs to a resource category. */
export interface Asset {
  id: AssetId
  resourceId: ResourceId
  modelName: string
  assetTag: string
  imageUrl: string // Path relative to the API base URL
  color: string // Consistent reservation colour
}

export interface Reservation {
  id: ReservationId
  resourceId: ResourceId
  assetId: AssetId
  employeeId: EmployeeId
  employeeName: string
  startTime: string // ISO 8601 instant with offset
  endTime: string
}

export interface BookingDraft {
  assetId: AssetId
  date: string // YYYY-MM-DD in the user's local (Alberta) timezone
  startTime: string // HH:mm, '' when not chosen
  endTime: string // HH:mm, '' when not chosen
}

export type BookingSlot = Pick<BookingDraft, 'date' | 'startTime' | 'endTime'>

/** A validated booking, before it is associated with the selected employee. */
export interface BookingRequest {
  assetId: AssetId
  startTime: string
  endTime: string
}

export interface CreateReservationRequest extends BookingRequest {
  employeeId: EmployeeId
}

export type FieldErrors = Partial<Record<keyof BookingDraft, string>>

/** Result of validating a booking draft. */
export interface DraftValidation {
  fieldErrors: FieldErrors
  conflict?: Reservation
  request?: BookingRequest
}

export interface ToastState {
  message: string
  kind: 'success' | 'warning' | 'error'
}
