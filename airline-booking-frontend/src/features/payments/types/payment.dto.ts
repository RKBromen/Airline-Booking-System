/** Provisional: doc 05-1 module 9. */
import type { CheckoutPaymentMethod, PaymentStatus, PaymentMethod } from './payment.enums'

export interface CreatePaymentRequest { paymentMethod: CheckoutPaymentMethod }
export interface CreatePaymentResponse {
  paymentId: string
  bookingId: string
  amount: number
  paymentMethod: CheckoutPaymentMethod
  status: PaymentStatus
  paymentUrl: string
}
// History's paidAt null vs omitted semantics and detail/admin DTOs need confirmation.
// Keep those entire responses unknown instead of inferring JSON from SQL columns.

export interface PaymentHistoryResponse {
  id: string
  paymentMethod: CheckoutPaymentMethod
  amount: number
  status: PaymentStatus
  createdAt: string
  paidAt: string | null
}

/** Payment record returned by GET /api/v1/admin/payments */
export interface AdminPaymentDTO {
  id: string
  bookingId: string
  bookingCode: string
  transactionId: string | null
  paymentMethod: PaymentMethod
  status: PaymentStatus
  amount: number
  createdAt: string
  paidAt: string | null
}

/** Supported admin payment list filters */
export type AdminPaymentSortBy = 'createdAt' | 'paidAt' | 'amount'
export type SortDirection = 'ASC' | 'DESC'

export interface AdminPaymentListParams {
  keyword?: string
  status?: PaymentStatus
  paymentMethod?: PaymentMethod
  sortBy?: AdminPaymentSortBy
  direction?: SortDirection
  page?: number
  size?: number
}

/** Minimal Spring Boot Page response */
export interface PageResponse<T> {
  content: T[]
  totalElements: number
  totalPages: number
  number: number
  size: number
  numberOfElements: number
  first: boolean
  last: boolean
  empty: boolean
}

/** Payment detail returned by GET /api/v1/payments/{id} */
export interface PaymentDetailDTO {
  id: string
  bookingId: string
  bookingCode: string
  amount: number
  paymentMethod: PaymentMethod
  status: PaymentStatus
  transactionId: string | null
  createdAt: string
  paidAt: string | null
  updatedAt: string | null
}