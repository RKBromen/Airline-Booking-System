
import { Input, Select, Space } from 'antd'
import { BOOKING_STATUSES } from '../types/booking.enums'
import type {
    AdminBookingListParams,
    AdminBookingSortBy,
    BookingSortDirection,
} from '../types/booking.dto'

interface Props {
    keyword: string
    status?: AdminBookingListParams['status']
    sortBy: AdminBookingSortBy
    direction: BookingSortDirection
    onKeywordChange: (value: string) => void
    onStatusChange: (value: AdminBookingListParams['status']) => void
    onSortByChange: (value: AdminBookingSortBy) => void
    onDirectionChange: (value: BookingSortDirection) => void
}

export function AdminBookingFilters({
    keyword,
    status,
    sortBy,
    direction,
    onKeywordChange,
    onStatusChange,
    onSortByChange,
    onDirectionChange,
}: Props) {
    return (
        <Space wrap className="management-filters">
            <Input.Search
                placeholder="Tìm mã booking hoặc hành khách..."
                allowClear
                value={keyword}
                onChange={(event) => onKeywordChange(event.target.value)}
                style={{ width: 280 }}
            />

            <Select
                placeholder="Trạng thái"
                allowClear
                value={status}
                onChange={onStatusChange}
                style={{ width: 170 }}
                options={BOOKING_STATUSES.map((value) => ({
                    value,
                    label: value,
                }))}
            />

            <Select
                value={sortBy}
                onChange={onSortByChange}
                style={{ width: 170 }}
                options={[
                    { value: 'createdAt', label: 'Ngày đặt' },
                    { value: 'departureTime', label: 'Giờ khởi hành' },
                    { value: 'totalAmount', label: 'Tổng tiền' },
                ]}
            />

            <Select
                value={direction}
                onChange={onDirectionChange}
                style={{ width: 130 }}
                options={[
                    { value: 'DESC', label: 'Giảm dần' },
                    { value: 'ASC', label: 'Tăng dần' },
                ]}
            />
        </Space>
    )
}
