
import { useState } from 'react'
import { Card } from 'antd'
import { useAdminPayments } from '../hooks/useAdminPayments'
import { AdminPaymentTable } from '../components/AdminPaymentTable'
import { AdminPaymentFilters } from '../components/AdminPaymentFilters'
import type {
    AdminPaymentListParams,
    AdminPaymentSortBy,
    SortDirection,
} from '../types/payment.dto'

export function AdminPaymentListPage() {
    const [keyword, setKeyword] = useState('')
    const [status, setStatus] = useState<AdminPaymentListParams['status']>()
    const [paymentMethod, setPaymentMethod] =
        useState<AdminPaymentListParams['paymentMethod']>()
    const [sortBy, setSortBy] = useState<AdminPaymentSortBy>('createdAt')
    const [direction, setDirection] = useState<SortDirection>('DESC')
    const [page, setPage] = useState(0)
    const size = 10

    const params: AdminPaymentListParams = {
        keyword: keyword.trim() || undefined,
        status,
        paymentMethod,
        sortBy,
        direction,
        page,
        size,
    }

    const query = useAdminPayments(params)

    return (
        <Card className="payment-list-card">
            <div className="management-page-header">
                <h2>Quản lý thanh toán</h2>
                <p>Danh sách giao dịch thanh toán trong hệ thống.</p>
            </div>

            <AdminPaymentFilters
                keyword={keyword}
                status={status}
                paymentMethod={paymentMethod}
                sortBy={sortBy}
                direction={direction}
                onKeywordChange={(value) => {
                    setKeyword(value)
                    setPage(0)
                }}
                onStatusChange={(value) => {
                    setStatus(value)
                    setPage(0)
                }}
                onPaymentMethodChange={(value) => {
                    setPaymentMethod(value)
                    setPage(0)
                }}
                onSortByChange={(value) => {
                    setSortBy(value)
                    setPage(0)
                }}
                onDirectionChange={(value) => {
                    setDirection(value)
                    setPage(0)
                }}
            />

            <AdminPaymentTable
                data={query.data?.content ?? []}
                loading={query.isFetching}
                page={page}
                pageSize={size}
                total={query.data?.totalElements ?? 0}
                onPageChange={setPage}
            />
        </Card>
    )
}
