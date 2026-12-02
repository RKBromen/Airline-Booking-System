
import { Alert, Button, Card, Descriptions, Result, Space, Tag } from 'antd'
import { Link, useSearchParams } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { useBookingDetail } from '../../bookings/hooks/useBookingDetail'
import { paymentApi } from '../api/payment.api'
import { routeTo } from '../../../app/router/paths'

export function PaymentResultPage() {
    const [searchParams] = useSearchParams()

    const bookingId = searchParams.get('bookingId') ?? ''

    const {
        data: booking,
        isPending: bookingLoading,
        isError: bookingError,
    } = useBookingDetail(bookingId, true)

    const {
        data: payments,
        isPending: paymentsLoading,
        isError: paymentsError,
    } = useQuery({
        queryKey: ['payments', 'history', bookingId],
        queryFn: () => paymentApi.history(bookingId),
        enabled: Boolean(bookingId),
        retry: false,
        refetchInterval: (query) => {
            const history = query.state.data

            if (
                booking?.status === 'PENDING' &&
                history?.some((payment) => payment.status === 'PENDING')
            ) {
                return 2000
            }

            return false
        },
    })

    if (!bookingId) {
        return (
            <Result status="404" title="Không tìm thấy thông tin thanh toán"
                extra={<Link to="/my-bookings"><Button type="primary">Xem booking của tôi</Button></Link>} />
        )
    }

    if (bookingLoading || paymentsLoading) {
        return (
            <Card loading />
        )
    }

    if (bookingError || paymentsError || !booking || !payments) {
        return (
            <Result status="error" title="Không thể tải kết quả thanh toán"
                subTitle="Vui lòng thử lại sau."
                extra={<Link to="/my-bookings"><Button>Xem booking của tôi</Button></Link>} />
        )
    }

    const latestPayment = [...payments].sort(
        (a, b) =>
            new Date(b.createdAt).getTime() -
            new Date(a.createdAt).getTime()
    )[0]

    const formatMoney = (amount: number) =>
        `${amount.toLocaleString('vi-VN')} VND`

    const formatDate = (date: string | null) => {
        if (!date) return 'Chưa có'
        const normalized = date.endsWith('Z') || /[+-]\d{2}:\d{2}$/.test(date) ? date : `${date}Z`
        return new Date(normalized).toLocaleString('vi-VN')
    }

    if (!latestPayment) {
        return (
            <Result status="info" title="Chưa tìm thấy giao dịch thanh toán"
                subTitle={`Mã booking: ${booking.bookingCode}`}
                extra={<Link to={routeTo.bookingDetail(booking.id)}><Button type="primary">Chi tiết booking</Button></Link>} />
        )
    }

    const isSuccess = latestPayment.status === 'SUCCESS' && booking.status === 'CONFIRMED'
    const isPending = latestPayment.status === 'PENDING' && booking.status === 'PENDING'
    const isExpiredUnconfirmed = latestPayment.status === 'PENDING' && booking.status === 'EXPIRED'
    const isPaidButNotConfirmed = latestPayment.status === 'SUCCESS' && booking.status !== 'CONFIRMED'

    return (
        <div className="payment-result-page booking-page">
            <Result
                status={isSuccess ? 'success' : isPending ? 'info' : isExpiredUnconfirmed || isPaidButNotConfirmed ? 'warning' : 'error'}
                title={isSuccess
                    ? 'Thanh toán thành công'
                    : isPending
                        ? 'Đang xác nhận thanh toán'
                        : isExpiredUnconfirmed
                            ? 'Booking đã hết hạn, chưa xác nhận thanh toán'
                            : isPaidButNotConfirmed
                                ? 'Đã nhận thanh toán nhưng booking chưa được xác nhận'
                                : 'Thanh toán không thành công'}
                subTitle={isSuccess
                    ? 'Booking của bạn đã được xác nhận.'
                    : isPending
                        ? 'Giao dịch đang được xử lý. Trang sẽ tự động cập nhật khi nhận được kết quả.'
                        : isExpiredUnconfirmed
                            ? 'Hệ thống chưa nhận được kết quả xác nhận từ VNPay. Vui lòng kiểm tra giao dịch trước khi thanh toán lại.'
                            : isPaidButNotConfirmed
                                ? 'Vui lòng liên hệ hỗ trợ để đối soát giao dịch và xử lý booking.'
                                : 'Giao dịch chưa được xác nhận thành công.'}
            />
            {isPending && <Alert type="info" showIcon message="Đang chờ phản hồi từ cổng thanh toán" />}
            {isExpiredUnconfirmed && <Alert type="warning" showIcon message="Không thanh toán lại cho booking này trước khi kiểm tra trạng thái giao dịch với VNPay." />}
            {isPaidButNotConfirmed && <Alert type="warning" showIcon message="Giao dịch đã được ghi nhận; cần đối soát booking hoặc hoàn tiền." />}
            <Card title="Chi tiết booking" className="booking-card">
                <Descriptions column={{ xs: 1, sm: 2 }} items={[
                    { key: 'booking', label: 'Mã booking', children: <strong>{booking.bookingCode}</strong> },
                    { key: 'booking-status', label: 'Trạng thái booking', children: <Tag color={booking.status === 'CONFIRMED' ? 'success' : booking.status === 'PENDING' ? 'processing' : 'default'}>{booking.status}</Tag> },
                    { key: 'flight', label: 'Chuyến bay', children: booking.flight.flight_number },
                    { key: 'route', label: 'Hành trình', children: <strong>{booking.flight.departureAirport} → {booking.flight.arrivalAirport}</strong> },
                    { key: 'departure', label: 'Khởi hành', children: formatDate(booking.flight.departureTime) },
                    { key: 'passenger-count', label: 'Số hành khách', children: booking.passengers.length },
                    ...booking.passengers.map((passenger, index) => ({
                        key: `passenger-${passenger.id}`,
                        label: `Hành khách ${index + 1}`,
                        children: `${passenger.fullName} · Ghế ${passenger.seatNumber}`,
                    })),
                    { key: 'total', label: 'Tổng tiền booking', children: <strong>{formatMoney(booking.totalAmount)}</strong> },
                ]} />
            </Card>
            <Card title="Thông tin giao dịch" className="booking-card">
                <Descriptions column={{ xs: 1, sm: 2 }} items={[
                    { key: 'transaction', label: 'Mã giao dịch', children: latestPayment.id },
                    { key: 'method', label: 'Phương thức', children: latestPayment.paymentMethod },
                    { key: 'amount', label: 'Số tiền', children: <strong>{formatMoney(latestPayment.amount)}</strong> },
                    { key: 'payment-status', label: 'Trạng thái giao dịch', children: <Tag color={latestPayment.status === 'SUCCESS' ? 'success' : latestPayment.status === 'PENDING' ? 'processing' : 'default'}>{latestPayment.status}</Tag> },
                    { key: 'created', label: 'Thời gian tạo', children: formatDate(latestPayment.createdAt) },
                    { key: 'paid', label: 'Thời gian thanh toán', children: formatDate(latestPayment.paidAt) },
                ]} />
            </Card>
            <Space className="booking-page-actions" wrap>
                <Link to={routeTo.bookingDetail(booking.id)}><Button size="large">Quay lại chi tiết booking</Button></Link>
                <Link to={routeTo.bookingPayments(booking.id)}><Button size="large">Lịch sử thanh toán</Button></Link>
                {booking.status === 'PENDING' && <Link to={routeTo.bookingCheckout(booking.id)}><Button type="primary" size="large">Quay lại thanh toán</Button></Link>}
            </Space>
        </div>
    )
}
