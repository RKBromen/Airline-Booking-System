/** Provisional: doc 05-1 module 8. Required fields mirror its example;
 * SQL nullability alone cannot establish HTTP request/response nullability. */
import type { BookingStatus, Gender } from './booking.enums'

export interface BookingPassengerRequest {
  fullName: string
  dateOfBirth: string
  gender: Gender
  documentNumber: string
  flightSeatId: string
}
export interface CreateBookingRequest { flightScheduleId: string; passengers: BookingPassengerRequest[] }
export interface BookingPassengerResponse { id: string; fullName: string; seatNumber: string }
export interface CreateBookingResponse {
  id: string
  bookingCode: string
  flightScheduleId: string
  status: BookingStatus
  totalAmount: number
  expiresAt: string
  passengers: BookingPassengerResponse[]
}
export interface BookingDetailResponse {
  id: string
  bookingCode: string
  status: BookingStatus
  flight: { flight_number: string; departureAirport: string; arrivalAirport: string; departureTime: string }
  passengers: BookingPassengerResponse[]
  totalAmount: number
  expiresAt: string
}
export interface CancelBookingResponse { id: string; status: 'CANCELLED' }

/** Admin booking list item returned by GET /api/v1/admin/bookings */
export interface AdminBookingDTO {
  id: string
  bookingCode: string
  createdAt: string
  status: BookingStatus
  primaryPassenger: string
  passengerCount: number
  flightNumber: string
  departureAirport: string
  arrivalAirport: string
  departureTime: string
  totalAmount: number
}

/** Supported admin booking list filters */
export type AdminBookingSortBy =
  | 'createdAt'
  | 'departureTime'
  | 'totalAmount'

export type BookingSortDirection = 'ASC' | 'DESC'

export interface AdminBookingListParams {
  keyword?: string
  status?: BookingStatus
  sortBy?: AdminBookingSortBy
  direction?: BookingSortDirection
  page?: number
  size?: number
}

/** Spring Boot Page response */
export interface BookingPageResponse<T> {
  content: T[]
  totalElements: number
  totalPages: number
  number: number
  size: number
  numberOfElements: number
  first: boolean
  last: boolean
  empty: boolean
}

export interface BookingHistoryDTO {
  id: string
  bookingCode: string
  createAt: string
  status: BookingStatus
  totalAmount: number
  flightNumber: string
  departureAirport: string
  arrivalAirport: string
  departureTime: string
  arrivalTime: string
}