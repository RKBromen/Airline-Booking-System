import { useQuery } from '@tanstack/react-query'
import { paymentApi } from '../api/payment.api'
import { queryKeys } from '../../../shared/constants/queryKeys'

export function useAdminPaymentDetail(id?: string) {
    return useQuery({
        queryKey: queryKeys.payments.detail(id ?? ''),
        queryFn: () => paymentApi.get(id!),
        enabled: Boolean(id),
        retry: false,
    })
}