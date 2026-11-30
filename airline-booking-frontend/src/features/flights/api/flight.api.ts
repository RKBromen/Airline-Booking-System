import { axiosClient } from '../../../shared/api/axiosClient'
import { endpoints } from '../../../shared/api/endpoints'
import type { FlightListParams, FlightRequest, FlightResponse, FlightStatusRequest } from '../types/flight.dto'

export const flightApi = {
  list: async (params: FlightListParams = {}) =>
    (await axiosClient.get<FlightResponse[]>(endpoints.flights.root, { params })).data,
  get: async (id: string) => (await axiosClient.get<FlightResponse>(endpoints.flights.detail(id))).data,
  create: async (request: FlightRequest) =>
    (await axiosClient.post<FlightResponse>(endpoints.flights.root, request)).data,
  update: async (id: string, request: FlightRequest) =>
    (await axiosClient.put<FlightResponse>(endpoints.flights.detail(id), request)).data,
  updateStatus: async (id: string, request: FlightStatusRequest) =>
    (await axiosClient.patch<FlightResponse>(endpoints.flights.status(id), request)).data,
}
export const plannedFlightApi = flightApi
