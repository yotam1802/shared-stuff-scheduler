export type ResourceId = number
export type ReservationId = number

export interface Resource {
  id: ResourceId
  name: string
}

export interface Reservation {
  id: ReservationId
  resourceId: ResourceId
  employeeName: string
  startTime: string // ISO 8601 instant with offset
  endTime: string
}

export interface BookingDraft {
  resourceId: ResourceId
  employeeName: string
  date: string // YYYY-MM-DD in the user's local (Alberta) timezone
  startTime: string // HH:mm, '' when not chosen
  endTime: string // HH:mm, '' when not chosen
}

export type BookingSlot = Pick<BookingDraft, 'date' | 'startTime' | 'endTime'>

export interface CreateReservationRequest {
  resourceId: ResourceId
  employeeName: string
  startTime: string
  endTime: string
}

export type FieldErrors = Partial<Record<keyof BookingDraft, string>>

/** Result of validating a booking draft. */
export interface DraftValidation {
  fieldErrors: FieldErrors
  conflict?: Reservation
  request?: CreateReservationRequest
}

export interface ToastState {
  message: string
  kind: 'success' | 'warning' | 'error'
}
