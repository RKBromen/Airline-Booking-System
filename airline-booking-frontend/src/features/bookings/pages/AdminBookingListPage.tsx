
import { useState } from 'react'
import { Card, Alert } from 'antd'
import { useAdminBookings } from '../hooks/useAdminBookings'
import { AdminBookingTable } from '../components/AdminBookingTable'
import { AdminBookingFilters } from '../components/AdminBookingFilters'
import type {
    AdminBookingListParams,
    AdminBookingSortBy,
    BookingSortDirection,
} from '../types/booking.dto'
import { PageHeader } from '../../../components/ui/PageHeader'

export function AdminBookingListPage() {
    const [keyword, setKeyword] = useState('')
    const [status, setStatus] =
        useState<AdminBookingListParams['status']>()
    const [sortBy, setSortBy] =
        useState<AdminBookingSortBy>('createdAt')
    const [direction, setDirection] =
        useState<BookingSortDirection>('DESC')
    const [page, setPage] = useState(0)

    const size = 10

    const params: AdminBookingListParams = {
        keyword: keyword.trim() || undefined,
        status,
        sortBy,
        direction,
        page,
        size,
    }

    const query = useAdminBookings(params)

    return (
        <Card className="management-list-card">
            <PageHeader
                title="Quản lý booking"
                description="Danh sách tất cả booking trong hệ thống."
                eyebrow="Quản lý đặt vé"
            />

            <AdminBookingFilters
                keyword={keyword}
                status={status}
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
                onSortByChange={(value) => {
                    setSortBy(value)
                    setPage(0)
                }}
                onDirectionChange={(value) => {
                    setDirection(value)
                    setPage(0)
                }}
            />

            {query.isError ? (
                <Alert
                    type="error"
                    showIcon
                    message="Không thể tải danh sách booking."
                    description="Vui lòng kiểm tra quyền truy cập hoặc kết nối máy chủ."
                />
            ) : (
                <AdminBookingTable
                    data={query.data?.content ?? []}
                    loading={query.isFetching}
                    page={page}
                    pageSize={size}
                    total={query.data?.totalElements ?? 0}
                    onPageChange={setPage}
                />
            )}
        </Card>
    )
}
