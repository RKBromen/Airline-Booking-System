import { Alert, Breadcrumb, Button, Card, Descriptions, Space, Tag } from 'antd'
import { Link, useParams } from 'react-router'
import { routeTo, ROUTES } from '../../../app/router/paths'
import { useBookingDetail } from '../hooks/useBookingDetail'
import type { BookingStatus } from '../types/booking.enums'

const statusLabels: Record<BookingStatus, { label: string; color: string }> = {
  PENDING: { label: 'Chờ thanh toán', color: 'processing' },
  CONFIRMED: { label: 'Đã xác nhận', color: 'success' },
  CANCELLED: { label: 'Đã hủy', color: 'default' },
  EXPIRED: { label: 'Đã hết hạn', color: 'error' },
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
    : new Intl.DateTimeFormat('vi-VN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(date)
}

export function BookingDetailPage() {
  const { bookingId } = useParams<{ bookingId: string }>()
  const { data: booking, isPending, isError } = useBookingDetail(bookingId ?? '', true)

  if (!bookingId) {
    return (
      <Card>
        <Alert
          type="error"
          showIcon
          message="Không tìm thấy booking"
          description="Đường dẫn booking không hợp lệ."
          action={<Link to={ROUTES.FLIGHTS}><Button>Quay lại tìm chuyến bay</Button></Link>}
        />
      </Card>
    )
  }

  if (isPending) {
    return <Card loading aria-label="Đang tải thông tin booking" />
  }

  if (isError || !booking) {
    return (
      <Card>
        <Alert
          type="error"
          showIcon
          message="Không thể tải thông tin booking"
          description="Booking không tồn tại hoặc bạn không có quyền truy cập."
          action={<Link to={ROUTES.FLIGHTS}><Button>Quay lại tìm chuyến bay</Button></Link>}
        />
      </Card>
    )
  }

  const status = statusLabels[booking.status]

  return (
    <div className="booking-page">
      <Breadcrumb items={[
        { title: <Link to={ROUTES.FLIGHTS}>Tìm chuyến bay</Link> },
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
            { key: 'status', label: 'Trạng thái', children: <Tag color={status.color}>{status.label}</Tag> },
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
        <Link to={ROUTES.FLIGHTS}>
          <Button size="large">Quay lại tìm chuyến bay</Button>
        </Link>
      </Space>
    </div>
  )
}
