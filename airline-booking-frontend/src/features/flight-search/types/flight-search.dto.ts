/** Mirrors the current Java native-query projection; its property names follow the Java DTO. */
import type { SeatClass } from '../../aircrafts/types/aircraft.enums'
import type { FlightSeatStatus } from '../../flight-schedules/types/flight-schedule.enums'

export interface FlightSearchParams { departure?: string; arrival?: string; date?: string }
export interface FlightSearchItem {
  id: string
  flight_id: string
  departure_id: string
  arrival_id: string
  departure_time: string
  arrival_time: string
  base_price: number
  seatAvailable: number
  bookable: boolean
}
export interface FlightSeatResponse {
  id: string
  seatNumber: string
  seatClass: SeatClass
  price: number
  status: FlightSeatStatus
}
export interface SeatMapResponse { scheduleId: string; seats: FlightSeatResponse[] }
export interface FlightScheduleDetail {
  id: string
  flightNumber: string
  departure_city: string
  departure_airport: string
  arrival_city: string
  arrival_airport: string
  departure_time: string
  arrival_time: string
  duration: string
  aircraft_number: string
  bookable: boolean
}
