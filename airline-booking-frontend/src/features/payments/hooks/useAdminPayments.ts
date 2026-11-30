import { useQuery } from '@tanstack/react-query'
import { paymentApi } from '../api/payment.api'
import type { AdminPaymentListParams } from '../types/payment.dto'
import { queryKeys } from '../../../shared/constants/queryKeys'

export function useAdminPayments(params: AdminPaymentListParams = {}) {
  return useQuery({
    queryKey: queryKeys.payments.admin(params),
    queryFn: () => paymentApi.adminList(params),
    retry: false,
  })
}