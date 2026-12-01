import { useQuery } from '@tanstack/react-query'
import { bookingApi } from '../api/booking.api'

export function useMyBookings() {
    return useQuery({
        queryKey: ['bookings', 'mine'],
        queryFn: () => bookingApi.mine(),
        retry: false,
    })
}