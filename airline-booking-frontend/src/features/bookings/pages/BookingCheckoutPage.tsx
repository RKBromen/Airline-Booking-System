
import { useEffect, useState } from 'react'
import { Alert, Breadcrumb, Button, Card, Radio, Space, Tag, Typography } from 'antd'
import { Link, useNavigate, useParams } from 'react-router'
import { useBookingDetail } from '../hooks/useBookingDetail'
import { useCreatePayment } from '../hooks/useCreatePayment'
import type { CheckoutPaymentMethod } from '../../payments/types/payment.enums'
import { routeTo, ROUTES } from '../../../app/router/paths'

function formatCurrency(value: number) {
    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND',
        maximumFractionDigits: 0,
    }).format(value)
}

function parseUtcDate(value: string) {
    return new Date(value.endsWith('Z') ? value : `${value}Z`)
}

export function BookingCheckoutPage() {
    const { bookingId } = useParams<{ bookingId: string }>()
    const navigate = useNavigate()
    const [countdown, setCountdown] = useState<{ expiresAt: string; seconds: number } | null>(null)

    const [paymentMethod, setPaymentMethod] =
        useState<CheckoutPaymentMethod>('VNPAY')

    const {
        data: booking,
        isPending,
        isError,
    } = useBookingDetail(bookingId ?? '', true)

    const createPayment = useCreatePayment(bookingId ?? '')
    const bookingStatus = booking?.status
    const bookingExpiresAt = booking?.expiresAt
    const remainingSeconds = countdown && countdown.expiresAt === bookingExpiresAt
        ? countdown.seconds
        : null
    const expiredNotice = bookingStatus === 'EXPIRED'
        || (bookingStatus === 'PENDING' && remainingSeconds === 0)

    useEffect(() => {
        if (bookingStatus !== 'PENDING' || !bookingExpiresAt) return

        const expiresAt = parseUtcDate(bookingExpiresAt)

        const updateRemainingTime = () => {
            const remaining = Math.max(
                0,
                Math.ceil((expiresAt.getTime() - Date.now()) / 1000)
            )
            setCountdown({ expiresAt: bookingExpiresAt, seconds: remaining })
        }

        const initialUpdate = window.setTimeout(updateRemainingTime, 0)
        const timer = window.setInterval(updateRemainingTime, 1000)
        return () => {
            window.clearTimeout(initialUpdate)
            window.clearInterval(timer)
        }
    }, [bookingStatus, bookingExpiresAt])

    useEffect(() => {
        if (!expiredNotice) return

        const timer = window.setTimeout(() => {
            navigate(ROUTES.FLIGHTS, { replace: true })
        }, 1500)

        return () => window.clearTimeout(timer)
    }, [expiredNotice, navigate])

    if (isPending) {
        return <p>Đang tải thông tin thanh toán...</p>
    }

    if (isError || !booking) {
        return (
            <section>
                <h1>Không tìm thấy booking</h1>
                <Link to="/">Quay lại trang chủ</Link>
            </section>
        )
    }

    // Backend sử dụng UTC cho expiresAt (LocalDateTime không có timezone).
    const expiresAt = parseUtcDate(booking.expiresAt)
    const isExpired = booking.status === 'EXPIRED' || remainingSeconds === 0

    const canPay =
        booking.status === 'PENDING' && remainingSeconds !== null && remainingSeconds > 0

    if (expiredNotice) {
        return (
            <section className="checkout-expired" role="alert">
                <h1>Đã quá hạn thanh toán</h1>
                <p>Ghế giữ của booking đã được giải phóng. Đang quay lại giao diện đặt vé...</p>
            </section>
        )
    }

    const handlePayment = () => {
        if (!canPay || createPayment.isPending) return

        createPayment.mutate(
            { paymentMethod },
            {
                onSuccess: (data) => {
                    if (data.paymentUrl) {
                        window.location.assign(data.paymentUrl)
                    }
                },
            }
        )
    }

    if (!canPay) {
        if (booking.status === 'PENDING' && remainingSeconds === null) {
            return <Card loading />
        }

        return (
            <section>
                <h1>Không thể thanh toán booking</h1>

                <p>Mã booking: <strong>{booking.bookingCode}</strong></p>
                <p>Trạng thái: {booking.status}</p>
                <p>
                    {isExpired
                        ? 'Booking đã hết hạn thanh toán.'
                        : 'Booking không còn ở trạng thái chờ thanh toán.'}
                </p>
                <Link to={`/bookings/${booking.id}`}><Button>Quay lại chi tiết booking</Button></Link>
            </section>
        )
    }

    return (
        <div className="checkout-page">
            <Breadcrumb items={[
                { title: <Link to={ROUTES.HOME}>Tìm chuyến bay</Link> },
                { title: <Link to={`/bookings/${booking.id}`}>Chi tiết booking</Link> },
                { title: 'Thanh toán' },
            ]} />
            <section className="page-intro booking-page-intro">
                <p className="eyebrow">Hoàn tất đặt vé</p>
                <h1>Thanh toán</h1>
                <p className="muted">Xác nhận thông tin và chọn phương thức thanh toán an toàn.</p>
            </section>
            {remainingSeconds !== null && (
                <Alert
                    className="checkout-countdown"
                    type={remainingSeconds <= 120 ? 'warning' : 'info'}
                    showIcon
                    role="timer"
                    aria-live="polite"
                    message={`Thời gian giữ ghế còn ${Math.floor(remainingSeconds / 60)} phút ${remainingSeconds % 60} giây`}
                    description="Hoàn tất thanh toán trước khi hết thời gian để xác nhận booking."
                />
            )}

            <div className="checkout-layout">
                <Card title="Phương thức thanh toán" className="booking-card checkout-method-card">
                    <Radio.Group
                        className="checkout-method-options"
                        value={paymentMethod}
                        onChange={event => setPaymentMethod(event.target.value)}
                        options={[
                            { label: 'VNPay', value: 'VNPAY' },
                            { label: 'MoMo', value: 'MOMO' },
                        ]}
                    />
                    <Typography.Paragraph type="secondary" className="checkout-method-note">
                        Bạn sẽ được chuyển đến cổng thanh toán để xác nhận giao dịch.
                    </Typography.Paragraph>
                </Card>

                <Card title="Tóm tắt booking" className="booking-card checkout-summary-card">
                    <div className="checkout-summary-row">
                        <span>Mã booking</span><strong>{booking.bookingCode}</strong>
                    </div>
                    <div className="checkout-summary-row">
                        <span>Trạng thái</span><Tag color="processing">Chờ thanh toán</Tag>
                    </div>
                    <div className="checkout-summary-row">
                        <span>Hành trình</span><strong>{booking.flight.departureAirport} → {booking.flight.arrivalAirport}</strong>
                    </div>
                    <div className="checkout-summary-row">
                        <span>Chuyến bay</span><strong>{booking.flight.flight_number}</strong>
                    </div>
                    <div className="checkout-summary-row">
                        <span>Khởi hành</span><strong>{new Date(booking.flight.departureTime).toLocaleString('vi-VN')}</strong>
                    </div>
                    <div className="checkout-summary-row">
                        <span>Hành khách / ghế</span>
                        <strong>{booking.passengers.map(passenger => `${passenger.fullName} · ${passenger.seatNumber}`).join(', ')}</strong>
                    </div>
                    <div className="checkout-total-row">
                        <span>Tổng thanh toán</span><strong>{formatCurrency(booking.totalAmount)}</strong>
                    </div>
                    <p className="checkout-expiry-note">Hạn thanh toán: {expiresAt.toLocaleString('vi-VN')}</p>
                </Card>
            </div>

            {createPayment.isError && (
                <Alert type="error" showIcon role="alert"
                    message="Không thể khởi tạo thanh toán"
                    description={createPayment.error instanceof Error
                        ? createPayment.error.message
                        : 'Vui lòng kiểm tra kết nối và thử lại.'}
                    className="checkout-error" />
            )}

            {createPayment.isSuccess && !createPayment.data.paymentUrl && (
                <Alert type="error" showIcon role="alert"
                    message="Không nhận được đường dẫn thanh toán"
                    description="Vui lòng quay lại chi tiết booking hoặc thử lại sau."
                    className="checkout-error" />
            )}

            <div className="checkout-actions">
                <Space wrap>
                    <Link to={`/bookings/${booking.id}`}><Button size="large">Quay lại chi tiết booking</Button></Link>
                    <Link to={routeTo.bookingPayments(booking.id)}><Button size="large">Lịch sử thanh toán</Button></Link>
                </Space>
                <Button type="primary" size="large" onClick={handlePayment}
                    disabled={createPayment.isPending} loading={createPayment.isPending}>
                    {createPayment.isPending ? 'Đang khởi tạo thanh toán...' : `Thanh toán ${formatCurrency(booking.totalAmount)}`}
                </Button>
            </div>
        </div>
    )
}
