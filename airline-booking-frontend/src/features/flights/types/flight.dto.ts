import type { FlightStatus } from './flight.enums'

export interface FlightRequest { flightNumber: string; departureAirportId: string; arrivalAirportId: string }
export interface FlightResponse {
  id: string
  flightNumber: string
  departureAirportId: string
  departureAirportCode: string
  arrivalAirportId: string
  arrivalAirportCode: string
  status: FlightStatus
}
export interface FlightListItem {
  id: string
  flightNumber: string
  departureAirportCode: string
  arrivalAirportCode: string
  status: FlightStatus
}
export interface FlightListParams { keyword?: string; status?: FlightStatus }
export interface FlightStatusRequest { status: FlightStatus }
