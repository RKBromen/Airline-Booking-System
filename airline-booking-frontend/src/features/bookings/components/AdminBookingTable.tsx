
import { Button, Table, Tag } from 'antd'
import type { TableProps } from 'antd'
import { Link } from 'react-router'
import type { AdminBookingDTO } from '../types/booking.dto'
import type { BookingStatus } from '../types/booking.enums'

interface Props {
    data: AdminBookingDTO[]
    loading: boolean
    page: number
    pageSize: number
    total: number
    onPageChange: (page: number) => void
}

const statusLabels: Record<
    BookingStatus,
    { label: string; color: string }
> = {
    PENDING: { label: 'Chờ xác nhận', color: 'processing' },
    CONFIRMED: { label: 'Đã xác nhận', color: 'success' },
    CANCELLED: { label: 'Đã hủy', color: 'error' },
    EXPIRED: { label: 'Đã hết hạn', color: 'default' },
}

const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND',
    }).format(amount)

const formatDate = (value: string) => {
    const date = new Date(value)

    if (Number.isNaN(date.getTime())) return value

    return new Intl.DateTimeFormat('vi-VN', {
        dateStyle: 'short',
        timeStyle: 'short',
    }).format(date)
}

export function AdminBookingTable({
    data,
    loading,
    page,
    pageSize,
    total,
    onPageChange,
}: Props) {
    const columns: TableProps<AdminBookingDTO>['columns'] = [
        {
            title: 'Mã booking',
            dataIndex: 'bookingCode',
            key: 'bookingCode',
            render: (value: string) => <strong>{value}</strong>,
        },
        {
            title: 'Hành khách',
            dataIndex: 'primaryPassenger',
            key: 'primaryPassenger',
        },
        {
            title: 'Chuyến bay',
            dataIndex: 'flightNumber',
            key: 'flightNumber',
        },
        {
            title: 'Hành trình',
            key: 'route',
            render: (_, record) =>
                `${record.departureAirport} → ${record.arrivalAirport}`,
        },
        {
            title: 'Khởi hành',
            dataIndex: 'departureTime',
            key: 'departureTime',
            render: (value: string) => formatDate(value),
        },
        {
            title: 'Số hành khách',
            dataIndex: 'passengerCount',
            key: 'passengerCount',
            align: 'center',
        },
        {
            title: 'Tổng tiền',
            dataIndex: 'totalAmount',
            key: 'totalAmount',
            render: (value: number) => formatCurrency(value),
        },
        {
            title: 'Trạng thái',
            dataIndex: 'status',
            key: 'status',
            render: (status: BookingStatus) => (
                <Tag color={statusLabels[status]?.color ?? 'default'}>
                    {statusLabels[status]?.label ?? status}
                </Tag>
            ),
        },
        {
            title: 'Ngày đặt',
            dataIndex: 'createdAt',
            key: 'createdAt',
            render: (value: string) => formatDate(value),
        },
        {
            title: 'Thao tác',
            key: 'action',
            render: (_, record) => (
                <Link to={`/management/bookings/${encodeURIComponent(record.id)}`}>
                    <Button size="small">Chi tiết</Button>
                </Link>
            ),
        },
    ]

    return (
        <Table<AdminBookingDTO>
            rowKey="id"
            columns={columns}
            dataSource={data}
            loading={loading}
            scroll={{ x: 1200 }}
            pagination={{
                current: page + 1,
                pageSize,
                total,
                showSizeChanger: false,
                showTotal: (value) => `Tổng ${value} booking`,
                onChange: (currentPage) => onPageChange(currentPage - 1),
            }}
        />
    )
}
