
import { Alert, Breadcrumb, Button, Card, Descriptions, Space, Tag } from 'antd'
import { Link, useParams } from 'react-router'
import { useBookingDetail } from '../hooks/useBookingDetail'
import { routeTo } from '../../../app/router/paths'

const statusLabels: Record<string, string> = {
    PENDING: 'Chờ thanh toán',
    CONFIRMED: 'Đã xác nhận',
    CANCELLED: 'Đã hủy',
    EXPIRED: 'Hết hạn',
}

function formatCurrency(value: number) {
    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND',
        maximumFractionDigits: 0,
    }).format(value)
}

function formatDateTime(value: string) {
    const date = new Date(value)
    return Number.isNaN(date.getTime())
        ? value
        : new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium', timeStyle: 'short' }).format(date)
}

export function BookingDetailPage() {
    const { bookingId } = useParams<{ bookingId: string }>()

    const {
        data: booking,
        isPending,
        isError,
        error,
    } = useBookingDetail(bookingId ?? '', true)

    if (isPending) {
        return <p>Đang tải thông tin booking...</p>
    }

    if (isError || !booking) {
        console.error('Get booking detail failed:', error)

        return (
            <section>
                <h1>Không thể tải thông tin booking</h1>
                <p>Booking không tồn tại hoặc bạn không có quyền truy cập.</p>
                <Link to="/">Quay lại trang chủ</Link>
            </section>
        )
    }

    return (
        <div className="booking-page">
            <Breadcrumb items={[
                { title: <Link to="/">Tìm chuyến bay</Link> },
                { title: 'Chi tiết booking' },
            ]} />
            <section className="page-intro booking-page-intro">
                <p className="eyebrow">Thông tin đặt chỗ</p>
                <h1>Chi tiết booking</h1>
                <p className="muted">Kiểm tra hành trình, hành khách và trạng thái thanh toán của bạn.</p>
            </section>

            {booking.status === 'PENDING' && (
                <Alert
                    showIcon
                    type="warning"
                    message="Booking đang chờ thanh toán"
                    description={`Vui lòng hoàn tất thanh toán trước ${formatDateTime(booking.expiresAt)} để giữ chỗ.`}
                    className="booking-alert"
                />
            )}

            <div className="booking-detail-grid">
                <Card title="Thông tin booking" className="booking-card">
                    <Descriptions column={1} items={[
                        { key: 'code', label: 'Mã booking', children: <strong>{booking.bookingCode}</strong> },
                        { key: 'status', label: 'Trạng thái', children: <Tag color={booking.status === 'CONFIRMED' ? 'success' : booking.status === 'PENDING' ? 'processing' : 'default'}>{statusLabels[booking.status] ?? booking.status}</Tag> },
                        { key: 'amount', label: 'Tổng tiền', children: <strong className="booking-total">{formatCurrency(booking.totalAmount)}</strong> },
                        { key: 'expires', label: 'Hạn thanh toán', children: booking.status === 'PENDING' ? formatDateTime(booking.expiresAt) : '—' },
                    ]} />
                </Card>

                <Card title="Hành trình" className="booking-card">
                    <Descriptions column={1} items={[
                        { key: 'flight', label: 'Chuyến bay', children: booking.flight.flight_number },
                        { key: 'route', label: 'Tuyến bay', children: <strong>{booking.flight.departureAirport} → {booking.flight.arrivalAirport}</strong> },
                        { key: 'departure', label: 'Khởi hành', children: formatDateTime(booking.flight.departureTime) },
                    ]} />
                </Card>
            </div>

            <Card title={`Hành khách (${booking.passengers.length})`} className="booking-card booking-passengers-card">
                <div className="booking-passenger-list">
                    {booking.passengers.map((passenger, index) => (
                        <div className="booking-passenger" key={passenger.id}>
                            <span className="booking-passenger-number">{index + 1}</span>
                            <div>
                                <strong>{passenger.fullName}</strong>
                                <span className="muted">Ghế {passenger.seatNumber}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </Card>

            <Space className="booking-page-actions" wrap>
                {booking.status === 'PENDING' && (
                    <Link to={routeTo.bookingCheckout(booking.id)}>
                        <Button type="primary" size="large">Tiếp tục thanh toán</Button>
                    </Link>
                )}
                <Link to={routeTo.bookingPayments(booking.id)}>
                    <Button size="large">Lịch sử thanh toán</Button>
                </Link>
                <Link to="/">
                    <Button size="large">Quay lại tìm chuyến bay</Button>
                </Link>
            </Space>
        </div>
    )
}
