import { useQuery } from '@tanstack/react-query'
import { bookingApi } from '../api/booking.api'
import type { AdminBookingListParams } from '../types/booking.dto'
import { queryKeys } from '../../../shared/constants/queryKeys'

export function useAdminBookings(params: AdminBookingListParams = {}) {
    return useQuery({
        queryKey: queryKeys.bookings.admin(params),
        queryFn: () => bookingApi.adminList(params),
        retry: false,
    })
}