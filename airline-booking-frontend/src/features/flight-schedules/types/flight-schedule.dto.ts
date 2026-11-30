import type { FlightScheduleStatus } from './flight-schedule.enums'

export interface FlightScheduleRequest {
  flightId: string
  aircraftId: string
  departureTime: string
  arrivalTime: string
  basePrice: number
}
export interface FlightScheduleResponse {
  id: string
  flightNumber: string
  aircraftRegistration: string
  departureAirportCode: string
  arrivalAirportCode: string
  flightId: string
  aircraftId: string
  departureTime: string
  arrivalTime: string
  basePrice: number
  status: FlightScheduleStatus
}
export interface FlightScheduleStatusRequest { status: FlightScheduleStatus }
export interface FlightScheduleStatusResponse { id: string; status: FlightScheduleStatus }
export interface FlightSeatPriceRequest { price: number }

export interface ScheduleSeatResponse {
  id: string
  seatNumber: string
  seatClass: string
  price: number
  status: 'AVAILABLE' | 'HELD' | 'BOOKED'
}
