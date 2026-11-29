import { useQuery } from '@tanstack/react-query'
import { bookingApi } from '../api/booking.api'
import { queryKeys } from '../../../shared/constants/queryKeys'

export function useAdminBookingDetail(id?: string) {
    return useQuery({
        queryKey: queryKeys.bookings.detail(id ?? ''),
        queryFn: () => bookingApi.adminGet(id!),
        enabled: Boolean(id),
        retry: false,
    })
}