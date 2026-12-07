import { useQuery } from '@tanstack/react-query'
import { paymentApi } from '../../payments/api/payment.api'
import type { PaymentHistoryResponse } from '../../payments/types/payment.dto'

export function useBookingPayments(bookingId: string) {
    return useQuery<PaymentHistoryResponse[]>({
        queryKey: ['payments', 'booking', bookingId],
        queryFn: () => paymentApi.history(bookingId),
        enabled: Boolean(bookingId),
        retry: false,
    })
}
