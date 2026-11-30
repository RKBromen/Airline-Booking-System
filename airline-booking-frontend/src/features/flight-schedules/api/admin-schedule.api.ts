import { axiosClient } from '../../../shared/api/axiosClient'
import { endpoints } from '../../../shared/api/endpoints'
import type { FlightScheduleRequest, FlightScheduleResponse, ScheduleSeatResponse } from '../types/flight-schedule.dto'
import type { FlightScheduleStatus } from '../types/flight-schedule.enums'

export interface ScheduleFilters { flightId?: string; aircraftId?: string; status?: FlightScheduleStatus }
const urls = endpoints.schedules
export const adminScheduleApi = {
  list: async (params: ScheduleFilters = {}) => (await axiosClient.get<FlightScheduleResponse[]>(urls.root, { params })).data,
  get: async (id: string) => (await axiosClient.get<FlightScheduleResponse>(urls.detail(id))).data,
  create: async (request: FlightScheduleRequest) => (await axiosClient.post<FlightScheduleResponse>(urls.root, request)).data,
  update: async (id: string, request: FlightScheduleRequest) => (await axiosClient.put<FlightScheduleResponse>(urls.detail(id), request)).data,
  updateStatus: async (id: string, status: FlightScheduleStatus) =>
    (await axiosClient.patch<FlightScheduleResponse>(urls.status(id), { status })).data,
  seats: async (id: string) => (await axiosClient.get<ScheduleSeatResponse[]>(urls.seats(id))).data,
  updateSeatPrice: async (id: string, seatId: string, price: number) => (await axiosClient.patch<ScheduleSeatResponse>(urls.price(id, seatId), { price })).data,
}
