
import { Input, Select, Space } from 'antd'
import {
    PAYMENT_METHODS,
    PAYMENT_STATUSES,
} from '../types/payment.enums'
import type {
    AdminPaymentSortBy,
    SortDirection,
} from '../types/payment.dto'

interface AdminPaymentFiltersProps {
    keyword: string
    status?: (typeof PAYMENT_STATUSES)[number]
    paymentMethod?: (typeof PAYMENT_METHODS)[number]
    sortBy: AdminPaymentSortBy
    direction: SortDirection
    onKeywordChange: (value: string) => void
    onStatusChange: (value: (typeof PAYMENT_STATUSES)[number] | undefined) => void
    onPaymentMethodChange: (value: (typeof PAYMENT_METHODS)[number] | undefined) => void
    onSortByChange: (value: AdminPaymentSortBy) => void
    onDirectionChange: (value: SortDirection) => void
}

export function AdminPaymentFilters({
    keyword,
    status,
    paymentMethod,
    sortBy,
    direction,
    onKeywordChange,
    onStatusChange,
    onPaymentMethodChange,
    onSortByChange,
    onDirectionChange,
}: AdminPaymentFiltersProps) {
    return (
        <Space wrap style={{ width: '100%', marginBottom: 16 }}>
            <Input.Search
                allowClear
                placeholder="Mã giao dịch hoặc mã booking"
                value={keyword}
                onChange={(event) => onKeywordChange(event.target.value)}
                style={{ width: 280 }}
            />

            <Select
                allowClear
                placeholder="Trạng thái"
                value={status}
                onChange={onStatusChange}
                style={{ width: 160 }}
                options={PAYMENT_STATUSES.map(value => ({
                    value,
                    label: value,
                }))}
            />

            <Select
                allowClear
                placeholder="Phương thức"
                value={paymentMethod}
                onChange={onPaymentMethodChange}
                style={{ width: 180 }}
                options={PAYMENT_METHODS.map(value => ({
                    value,
                    label: value,
                }))}
            />

            <Select
                value={sortBy}
                onChange={onSortByChange}
                style={{ width: 160 }}
                options={[
                    { value: 'createdAt', label: 'Ngày tạo' },
                    { value: 'paidAt', label: 'Ngày thanh toán' },
                    { value: 'amount', label: 'Số tiền' },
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
