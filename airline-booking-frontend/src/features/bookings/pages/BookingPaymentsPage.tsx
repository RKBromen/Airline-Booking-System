import { Alert, Button, Card, Descriptions, Empty, List, Result, Space, Tag } from 'antd'
import { Link, useParams } from 'react-router'
import { routeTo, ROUTES } from '../../../app/router/paths'
import { useBookingDetail } from '../hooks/useBookingDetail'
import { useBookingPayments } from '../hooks/useBookingPayments'
import type { CheckoutPaymentMethod, PaymentStatus } from '../../payments/types/payment.enums'

const paymentStatusLabels: Record<PaymentStatus, { label: string; color: string }> = {
    PENDING: { label: 'Đang xử lý', color: 'processing' },
    SUCCESS: { label: 'Thành công', color: 'success' },
    FAILED: { label: 'Thất bại', color: 'error' },
    REFUNDED: { label: 'Đã hoàn tiền', color: 'default' },
}

const paymentMethodLabels: Record<CheckoutPaymentMethod, string> = {
    VNPAY: 'VNPay',
    MOMO: 'MoMo',
}

function formatCurrency(value: number) {
    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND',
        maximumFractionDigits: 0,
    }).format(value)
}

function formatDateTime(value: string | null) {
    if (!value) return '—'
    const normalized = value.endsWith('Z') || /[+-]\d{2}:\d{2}$/.test(value)
        ? value
        : `${value}Z`
    const date = new Date(normalized)
    return Number.isNaN(date.getTime())
        ? value
        : new Intl.DateTimeFormat('vi-VN', {
            dateStyle: 'medium',
            timeStyle: 'short',
        }).format(date)
}

export function BookingPaymentsPage() {
    const { bookingId } = useParams<{ bookingId: string }>()
    const paymentsQuery = useBookingPayments(bookingId ?? '')
    const bookingQuery = useBookingDetail(bookingId ?? '')

    if (!bookingId) {
        return (
            <Result
                status="404"
                title="Không tìm thấy lịch sử thanh toán"
                extra={<Link to={ROUTES.MY_BOOKINGS}><Button type="primary">Lịch sử đặt vé</Button></Link>}
            />
        )
    }

    if (paymentsQuery.isPending || bookingQuery.isPending) {
        return <Card loading aria-label="Đang tải lịch sử thanh toán" />
    }

    if (paymentsQuery.isError) {
        return (
            <Result
                status="error"
                title="Không thể tải lịch sử thanh toán"
                subTitle="Vui lòng thử lại sau."
                extra={<Link to={routeTo.bookingDetail(bookingId)}><Button>Quay lại booking</Button></Link>}
            />
        )
    }

    const payments = [...(paymentsQuery.data ?? [])].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )

    return (
        <div className="booking-page">
            <section className="page-intro booking-page-intro">
                <p className="eyebrow">Thông tin giao dịch</p>
                <h1>Lịch sử thanh toán</h1>
                <p className="muted">
                    Booking: <strong>{bookingQuery.data?.bookingCode ?? bookingId}</strong>
                </p>
            </section>

            {bookingQuery.isError && (
                <Alert
                    type="warning"
                    showIcon
                    message="Không tải được thông tin booking"
                    description="Lịch sử giao dịch vẫn được hiển thị bên dưới."
                    className="booking-alert"
                />
            )}

            {payments.length === 0 ? (
                <Card className="booking-card">
                    <Empty description="Booking này chưa có giao dịch thanh toán." />
                </Card>
            ) : (
                <List
                    dataSource={payments}
                    rowKey="id"
                    renderItem={(payment) => {
                        const status = paymentStatusLabels[payment.status]

                        return (
                            <List.Item>
                                <Card
                                    title={`Giao dịch ${payment.id}`}
                                    extra={<Tag color={status.color}>{status.label}</Tag>}
                                    className="booking-card"
                                    style={{ width: '100%' }}
                                >
                                    <Descriptions column={{ xs: 1, sm: 2 }} items={[
                                        { key: 'method', label: 'Phương thức', children: paymentMethodLabels[payment.paymentMethod] },
                                        { key: 'amount', label: 'Số tiền', children: <strong>{formatCurrency(payment.amount)}</strong> },
                                        { key: 'created', label: 'Thời gian tạo', children: formatDateTime(payment.createdAt) },
                                        { key: 'paid', label: 'Thời gian thanh toán', children: formatDateTime(payment.paidAt) },
                                    ]} />
                                </Card>
                            </List.Item>
                        )
                    }}
                />
            )}

            <Space className="booking-page-actions" wrap>
                <Link to={routeTo.bookingDetail(bookingId)}>
                    <Button size="large">Chi tiết booking</Button>
                </Link>
                <Link to={ROUTES.MY_BOOKINGS}>
                    <Button size="large">Lịch sử đặt vé</Button>
                </Link>
            </Space>
        </div>
    )
}
