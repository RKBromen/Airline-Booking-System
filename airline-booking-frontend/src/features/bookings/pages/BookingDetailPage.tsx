
import { Link, useParams } from 'react-router'
import {
    Alert,
    Button,
    Card,
    Col,
    Descriptions,
    Divider,
    Row,
    Space,
    Spin,
    Tag,
    Typography,
} from 'antd'
import { useBookingDetail } from '../hooks/useBookingDetail'
import { routeTo } from '../../../app/router/paths'
import './BookingDetailPage.css'

const { Title, Text } = Typography

function formatDateTime(value: string) {
    if (!value) return '—'

    return new Date(value).toLocaleString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    })
}

function getStatus(status: string) {
    const statusMap: Record<string, { label: string; color: string }> = {
        PENDING: { label: 'Chờ thanh toán', color: 'processing' },
        CONFIRMED: { label: 'Đã xác nhận', color: 'success' },
        CANCELLED: { label: 'Đã hủy', color: 'default' },
        EXPIRED: { label: 'Đã hết hạn', color: 'error' },
    }

    return statusMap[status] ?? { label: status, color: 'default' }
}

export function BookingDetailPage() {
    const { bookingId } = useParams<{ bookingId: string }>()

    const {
        data: booking,
        isPending,
        isError,
    } = useBookingDetail(bookingId ?? '', true)

    if (isPending) {
        return (
            <div className="booking-detail-loading">
                <Spin size="large" tip="Đang tải thông tin booking..." />
            </div>
        )
    }

    if (isError || !booking) {
        return (
            <Card>
                <Alert
                    type="error"
                    showIcon
                    message="Không thể tải thông tin booking"
                    description="Booking không tồn tại hoặc bạn không có quyền truy cập."
                />
                <Button type="link" href="/">
                    Quay lại trang chủ
                </Button>
            </Card>
        )
    }

    const status = getStatus(booking.status)

    return (
        <div className="booking-detail-page">
            <Card className="booking-detail-card">
                <div className="booking-detail-header">
                    <div>
                        <Title level={3}>Chi tiết booking</Title>
                        <Text type="secondary">
                            Mã đặt vé: {booking.bookingCode}
                        </Text>
                    </div>

                    <Tag color={status.color}>
                        {status.label}
                    </Tag>
                </div>

                {booking.status === 'PENDING' && (
                    <Alert
                        type="warning"
                        showIcon
                        message="Booking đang chờ thanh toán"
                        description="Vui lòng hoàn tất thanh toán trước khi booking hết hạn."
                        style={{ marginBottom: 24 }}
                    />
                )}

                <Title level={4}>Thông tin chuyến bay</Title>

                <Row gutter={[24, 20]} align="middle">
                    <Col xs={24} sm={10}>
                        <div className="booking-detail-airport">
                            <Title level={2}>
                                {booking.flight.departureAirport}
                            </Title>
                            <Text type="secondary">Sân bay khởi hành</Text>
                        </div>
                    </Col>

                    <Col xs={24} sm={4}>
                        <div className="booking-detail-plane">
                            ✈
                        </div>
                    </Col>

                    <Col xs={24} sm={10}>
                        <div className="booking-detail-airport booking-detail-arrival">
                            <Title level={2}>
                                {booking.flight.arrivalAirport}
                            </Title>
                            <Text type="secondary">Sân bay đến</Text>
                        </div>
                    </Col>
                </Row>

                <Divider />

                <Descriptions column={{ xs: 1, sm: 2 }}>
                    <Descriptions.Item label="Số hiệu chuyến bay">
                        <Text strong>
                            {booking.flight.flight_number}
                        </Text>
                    </Descriptions.Item>

                    <Descriptions.Item label="Khởi hành">
                        {formatDateTime(booking.flight.departureTime)}
                    </Descriptions.Item>

                    <Descriptions.Item label="Mã booking">
                        {booking.bookingCode}
                    </Descriptions.Item>

                    <Descriptions.Item label="Số hành khách">
                        {booking.passengers.length}
                    </Descriptions.Item>
                </Descriptions>

                <Divider />

                <Title level={4}>Danh sách hành khách</Title>

                {booking.passengers.map((passenger, index) => (
                    <Card
                        key={passenger.id}
                        size="small"
                        className="booking-passenger-card"
                    >
                        <Row justify="space-between" align="middle">
                            <Col>
                                <Text type="secondary">
                                    Hành khách {index + 1}
                                </Text>
                                <div>
                                    <Text strong>
                                        {passenger.fullName}
                                    </Text>
                                </div>
                            </Col>

                            <Col>
                                <Tag color="blue">
                                    Ghế {passenger.seatNumber}
                                </Tag>
                            </Col>
                        </Row>
                    </Card>
                ))}

                <Divider />

                <div className="booking-detail-total">
                    <Text type="secondary">Tổng tiền</Text>
                    <Title level={3}>
                        {booking.totalAmount.toLocaleString('vi-VN')} ₫
                    </Title>
                </div>

                {booking.status === 'PENDING' && (
                    <Text type="secondary">
                        Hạn thanh toán: {formatDateTime(booking.expiresAt)}
                    </Text>
                )}

                <Divider />

                <Space wrap>
                    {booking.status === 'PENDING' && (
                        <Button type="primary">
                            <Link to={routeTo.bookingCheckout(booking.id)}>
                                Tiến hành thanh toán
                            </Link>
                        </Button>
                    )}

                    <Button>
                        <Link to={routeTo.bookingPayments(booking.id)}>
                            Lịch sử thanh toán
                        </Link>
                    </Button>

                    <Button>
                        <Link to="/my-bookings">
                            Quay lại lịch sử đặt vé
                        </Link>
                    </Button>
                </Space>
            </Card>
        </div>
    )
}
