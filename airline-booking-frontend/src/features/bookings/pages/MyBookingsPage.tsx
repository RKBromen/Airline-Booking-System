import {
    Alert,
    Card,
    Col,
    Divider,
    Empty,
    List,
    Row,
    Spin,
    Tag,
    Typography,
} from 'antd'
import { useMyBookings } from '../hooks/useMyBookings'
import { Link } from 'react-router'
import { routeTo } from '../../../app/router/paths'
import './MyBookingsPage.css'

const { Text, Title } = Typography

function formatDateTime(value: string) {
    return new Date(value).toLocaleString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    })
}

function formatTime(value: string) {
    return new Date(value).toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
    })
}

function formatDate(value: string) {
    return new Date(value).toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    })
}

function getStatus(status: string) {
    const statusMap: Record<
        string,
        { label: string; color: string }
    > = {
        PENDING: { label: 'Chờ thanh toán', color: 'processing' },
        CONFIRMED: { label: 'Đã xác nhận', color: 'success' },
        CANCELLED: { label: 'Đã hủy', color: 'default' },
        EXPIRED: { label: 'Đã hết hạn', color: 'error' },
    }

    return statusMap[status] ?? {
        label: status,
        color: 'default',
    }
}

export function MyBookingsPage() {
    const query = useMyBookings()

    if (query.isLoading) {
        return (
            <div className="my-bookings-state">
                <Spin size="large" tip="Đang tải lịch sử đặt vé..." />
            </div>
        )
    }

    if (query.isError) {
        return (
            <Card className="my-bookings-card">
                <Alert
                    type="error"
                    showIcon
                    message="Không thể tải lịch sử đặt vé"
                    description="Vui lòng thử lại sau."
                />
            </Card>
        )
    }

    const bookings = query.data ?? []

    return (
        <Card className="my-bookings-card">
            <div className="my-bookings-header">
                <div>
                    <Title level={3}>Lịch sử đặt vé</Title>
                    <Text type="secondary">
                        Quản lý và theo dõi các chuyến bay bạn đã đặt.
                    </Text>
                </div>

                <div className="booking-count">
                    {bookings.length} booking
                </div>
            </div>

            {bookings.length === 0 ? (
                <Empty
                    className="my-bookings-empty"
                    description="Bạn chưa có lịch sử đặt vé."
                />
            ) : (
                <List
                    className="my-bookings-list"
                    dataSource={bookings}
                    rowKey="id"
                    renderItem={(booking) => {
                        const status = getStatus(booking.status)

                        return (
                            <List.Item>
                                <Card className="booking-history-item">
                                    <div className="booking-card-header">
                                        <div className="booking-flight-number">
                                            <Text type="secondary">
                                                Chuyến bay
                                            </Text>
                                            <Title level={4}>
                                                {booking.flightNumber}
                                            </Title>
                                        </div>

                                        <Tag color={status.color}>
                                            {status.label}
                                        </Tag>
                                    </div>

                                    <div className="booking-route">
                                        <div className="booking-airport">
                                            <Title level={2}>
                                                {booking.departureAirport}
                                            </Title>
                                            <Text type="secondary">
                                                {formatTime(booking.departureTime)}
                                            </Text>
                                            <Text className="booking-route-date">
                                                {formatDate(booking.departureTime)}
                                            </Text>
                                        </div>

                                        <div className="booking-route-line">
                                            <Text type="secondary">
                                                Hành trình
                                            </Text>
                                            <div className="route-line">
                                                <span />
                                                <span className="route-plane">
                                                    ✈
                                                </span>
                                                <span />
                                            </div>
                                            <Text type="secondary">
                                                {booking.departureAirport}
                                                {' → '}
                                                {booking.arrivalAirport}
                                            </Text>
                                        </div>

                                        <div className="booking-airport booking-airport-arrival">
                                            <Title level={2}>
                                                {booking.arrivalAirport}
                                            </Title>
                                            <Text type="secondary">
                                                {formatTime(booking.arrivalTime)}
                                            </Text>
                                            <Text className="booking-route-date">
                                                {formatDate(booking.arrivalTime)}
                                            </Text>
                                        </div>
                                    </div>

                                    <Divider />

                                    <Row gutter={[16, 12]}>
                                        <Col xs={24} sm={12}>
                                            <div className="booking-meta">
                                                <Text type="secondary">
                                                    Mã đặt vé
                                                </Text>
                                                <Text strong>
                                                    {booking.bookingCode}
                                                </Text>
                                            </div>
                                        </Col>

                                        <Col xs={24} sm={12}>
                                            <div className="booking-meta booking-meta-right">
                                                <Text type="secondary">
                                                    Ngày đặt
                                                </Text>
                                                <Text strong>
                                                    {formatDateTime(booking.createAt)}
                                                </Text>
                                            </div>
                                        </Col>
                                    </Row>

                                    <Divider />

                                    <div className="booking-total">
                                        <Text type="secondary">
                                            Tổng tiền
                                        </Text>
                                        <Title level={4}>
                                            {booking.totalAmount.toLocaleString(
                                                'vi-VN'
                                            )}{' '}
                                            ₫
                                        </Title>
                                    </div>

                                    <Divider />

                                    <div className="booking-detail-link">
                                        <Link to={routeTo.bookingDetail(booking.id)}>
                                            Xem chi tiết →
                                        </Link>
                                    </div>
                                </Card>
                            </List.Item>
                        )
                    }}
                />
            )}
        </Card>
    )
}
