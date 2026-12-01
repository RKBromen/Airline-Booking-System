import { useQuery } from '@tanstack/react-query'
import { Alert, Breadcrumb, Button, Card, Empty, Result, Table, Tag } from 'antd'
import type { TableColumnsType } from 'antd'
import { Link, useParams } from 'react-router'
import { routeTo } from '../../../app/router/paths'
import { useBookingDetail } from '../hooks/useBookingDetail'
import { paymentApi } from '../../payments/api/payment.api'
import type { PaymentHistoryResponse } from '../../payments/types/payment.dto'

const paymentStatusLabels: Record<string, string> = {
    PENDING: 'Đang xử lý',
    SUCCESS: 'Thành công',
    FAILED: 'Thất bại',
    REFUNDED: 'Đã hoàn tiền',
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
    const date = new Date(value)
    return Number.isNaN(date.getTime())
        ? value
        : new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium', timeStyle: 'short' }).format(date)
}

const columns: TableColumnsType<PaymentHistoryResponse> = [
    { title: 'Phương thức', dataIndex: 'paymentMethod', key: 'paymentMethod' },
    {
        title: 'Số tiền',
        dataIndex: 'amount',
        key: 'amount',
        render: (amount: number) => <strong>{formatCurrency(amount)}</strong>,
    },
    {
        title: 'Trạng thái',
        dataIndex: 'status',
        key: 'status',
        render: (status: PaymentHistoryResponse['status']) => (
            <Tag color={status === 'SUCCESS' ? 'success' : status === 'PENDING' ? 'processing' : 'default'}>
                {paymentStatusLabels[status] ?? status}
            </Tag>
        ),
    },
    { title: 'Ngày tạo', dataIndex: 'createdAt', key: 'createdAt', render: formatDateTime },
    { title: 'Ngày thanh toán', dataIndex: 'paidAt', key: 'paidAt', render: formatDateTime },
]

export function BookingPaymentsPage() {
    const { bookingId = '' } = useParams<{ bookingId: string }>()
    const bookingQuery = useBookingDetail(bookingId, Boolean(bookingId))
    const paymentsQuery = useQuery({
        queryKey: ['payments', 'history', bookingId],
        queryFn: () => paymentApi.history(bookingId),
        enabled: Boolean(bookingId),
        retry: false,
    })

    if (!bookingId) {
        return <Result status="404" title="Không tìm thấy booking" />
    }

    if (bookingQuery.isPending || paymentsQuery.isPending) {
        return <Card loading />
    }

    if (bookingQuery.isError || paymentsQuery.isError || !bookingQuery.data || !paymentsQuery.data) {
        return (
            <Result status="error" title="Không thể tải lịch sử thanh toán"
                subTitle="Vui lòng thử lại sau."
                extra={<Link to={routeTo.bookingDetail(bookingId)}><Button>Quay lại chi tiết booking</Button></Link>} />
        )
    }

    const booking = bookingQuery.data
    const pending = booking.status === 'PENDING'

    return (
        <div className="booking-page">
            <Breadcrumb items={[
                { title: <Link to={routeTo.bookingDetail(booking.id)}>Chi tiết booking</Link> },
                { title: 'Lịch sử thanh toán' },
            ]} />
            <section className="page-intro booking-page-intro">
                <p className="eyebrow">Giao dịch</p>
                <h1>Lịch sử thanh toán</h1>
                <p className="muted">Booking <strong>{booking.bookingCode}</strong> · {booking.flight.departureAirport} → {booking.flight.arrivalAirport}</p>
            </section>
            {paymentsQuery.data.length === 0 ? (
                <Card className="booking-card"><Empty description="Booking này chưa có giao dịch thanh toán." /></Card>
            ) : (
                <Card className="booking-card">
                    <Table
                        rowKey="id"
                        columns={columns}
                        dataSource={paymentsQuery.data}
                        pagination={false}
                        scroll={{ x: 700 }}
                    />
                </Card>
            )}
            {pending && (
                <Alert className="booking-alert" type="info" showIcon
                    message="Booking vẫn đang chờ thanh toán"
                    description="Bạn có thể tiếp tục thanh toán để xác nhận chỗ ngồi." />
            )}
            <div className="booking-page-actions">
                <Link to={routeTo.bookingDetail(booking.id)}><Button size="large">Quay lại chi tiết booking</Button></Link>
                {pending && <Link to={routeTo.bookingCheckout(booking.id)}><Button type="primary" size="large">Tiếp tục thanh toán</Button></Link>}
            </div>
        </div>
    )
}