import { axiosClient } from '../../../shared/api/axiosClient'
import { endpoints } from '../../../shared/api/endpoints'
import type {
  BookingDetailResponse,
  CancelBookingResponse,
  CreateBookingRequest,
  CreateBookingResponse,
  AdminBookingDTO,
  AdminBookingListParams,
  BookingPageResponse,
  BookingHistoryDTO
} from '../types/booking.dto'

const urls = endpoints.bookings
/** Design-only. No list envelopes or lookup-by-code response are specified. */
export const bookingApi = {
  create: async (request: CreateBookingRequest) =>
    (await axiosClient.post<CreateBookingResponse>(urls.root, request)).data,
  mine: async () => (await axiosClient.get<BookingHistoryDTO[]>(urls.me)).data,
  get: async (id: string) => (await axiosClient.get<BookingDetailResponse>(urls.detail(id))).data,
  byCode: async (code: string) => (await axiosClient.get<unknown>(urls.code(code))).data,
  cancel: async (id: string) => (await axiosClient.post<CancelBookingResponse>(urls.cancel(id))).data,
  adminList: async (params: AdminBookingListParams = {}) =>
    (
      await axiosClient.get<BookingPageResponse<AdminBookingDTO>>(
        urls.admin,
        { params }
      )
    ).data,
  adminGet: async (id: string) =>
    (
      await axiosClient.get<BookingDetailResponse>(
        `${urls.admin}/${encodeURIComponent(id)}`
      )
    ).data,
}
