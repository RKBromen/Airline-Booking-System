
import {
    Alert,
    Card,
    Descriptions,
    Table,
    Tag,
} from 'antd'
import type { TableProps } from 'antd'
import { Link, useParams } from 'react-router'
import { PageHeader } from '../../../components/ui/PageHeader'
import { ROUTES } from '../../../app/router/paths'
import { useAdminBookingDetail } from '../hooks/useAdminBookingDetail'
import type { BookingDetailResponse, BookingPassengerResponse } from '../types/booking.dto'
import type { BookingStatus } from '../types/booking.enums'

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

const formatDate = (value: string | null | undefined) => {
    if (!value) return 'Chưa có'

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) return value

    return new Intl.DateTimeFormat('vi-VN', {
        dateStyle: 'short',
        timeStyle: 'medium',
    }).format(date)
}

const passengerColumns: TableProps<BookingPassengerResponse>['columns'] = [
    {
        title: 'Họ và tên',
        dataIndex: 'fullName',
        key: 'fullName',
    },
    {
        title: 'Ghế',
        dataIndex: 'seatNumber',
        key: 'seatNumber',
    },
]

export function AdminBookingDetailPage() {
    const { id } = useParams()
    const query = useAdminBookingDetail(id)

    const booking: BookingDetailResponse | undefined = query.data

    return (
        <>
            <Link className="back-link" to={ROUTES.ADMIN_BOOKINGS}>
                ← Quay lại danh sách booking
            </Link>

            <PageHeader
                title={booking?.bookingCode ?? 'Chi tiết booking'}
                description="Thông tin đặt vé và hành khách."
                eyebrow="Quản lý booking"
            />

            {!id && (
                <Alert
                    type="error"
                    showIcon
                    message="ID booking không hợp lệ."
                />
            )}

            {id && query.isLoading && (
                <Card loading />
            )}

            {id && query.isError && (
                <Alert
                    type="error"
                    showIcon
                    message="Không thể tải thông tin booking."
                    description="Booking không tồn tại hoặc bạn không có quyền truy cập."
                />
            )}

            {booking && (
                <>
                    <Card title="Thông tin booking" className="management-detail-card">
                        <Descriptions bordered column={{ xs: 1, sm: 2, md: 2 }}>
                            <Descriptions.Item label="Mã booking">
                                <strong>{booking.bookingCode}</strong>
                            </Descriptions.Item>

                            <Descriptions.Item label="Trạng thái">
                                <Tag color={statusLabels[booking.status]?.color ?? 'default'}>
                                    {statusLabels[booking.status]?.label ?? booking.status}
                                </Tag>
                            </Descriptions.Item>

                            <Descriptions.Item label="ID booking">
                                {booking.id}
                            </Descriptions.Item>

                            <Descriptions.Item label="Tổng tiền">
                                <strong>{formatCurrency(booking.totalAmount)}</strong>
                            </Descriptions.Item>

                            <Descriptions.Item label="Hạn thanh toán">
                                {formatDate(booking.expiresAt)}
                            </Descriptions.Item>
                        </Descriptions>
                    </Card>

                    <Card
                        title="Thông tin chuyến bay"
                        className="management-detail-card"
                    >
                        <Descriptions bordered column={{ xs: 1, sm: 2 }}>
                            <Descriptions.Item label="Số hiệu chuyến bay">
                                {booking.flight.flight_number}
                            </Descriptions.Item>

                            <Descriptions.Item label="Giờ khởi hành">
                                {formatDate(booking.flight.departureTime)}
                            </Descriptions.Item>

                            <Descriptions.Item label="Sân bay đi">
                                {booking.flight.departureAirport}
                            </Descriptions.Item>

                            <Descriptions.Item label="Sân bay đến">
                                {booking.flight.arrivalAirport}
                            </Descriptions.Item>
                        </Descriptions>
                    </Card>

                    <Card
                        title={`Danh sách hành khách (${booking.passengers.length})`}
                        className="management-detail-card"
                    >
                        <Table<BookingPassengerResponse>
                            rowKey="id"
                            columns={passengerColumns}
                            dataSource={booking.passengers}
                            pagination={false}
                            scroll={{ x: 500 }}
                        />
                    </Card>
                </>
            )}
        </>
    )
}
