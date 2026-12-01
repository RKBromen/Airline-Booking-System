
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { useBookingDetail } from '../hooks/useBookingDetail'
import { useCreatePayment } from '../hooks/useCreatePayment'
import type { CheckoutPaymentMethod } from '../../payments/types/payment.enums'
import { ROUTES } from '../../../app/router/paths'

export function BookingCheckoutPage() {
    const { bookingId } = useParams<{ bookingId: string }>()
    const navigate = useNavigate()
    const [expiredNotice, setExpiredNotice] = useState(false)
    const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null)

    const [paymentMethod, setPaymentMethod] =
        useState<CheckoutPaymentMethod>('VNPAY')

    const {
        data: booking,
        isPending,
        isError,
    } = useBookingDetail(bookingId ?? '', true)

    const createPayment = useCreatePayment(bookingId ?? '')

    useEffect(() => {
        if (!booking || booking.status !== 'PENDING' || !booking.expiresAt) {
            setRemainingSeconds(null)
            if (booking?.status === 'EXPIRED') {
                setExpiredNotice(true)
            }
            return
        }

        const expiresAt = new Date(
            booking.expiresAt.endsWith('Z')
                ? booking.expiresAt
                : `${booking.expiresAt}Z`
        )

        const updateRemainingTime = () => {
            const remaining = Math.max(
                0,
                Math.ceil((expiresAt.getTime() - Date.now()) / 1000)
            )
            setRemainingSeconds(remaining)

            if (remaining === 0) {
                setExpiredNotice(true)
            }
        }

        updateRemainingTime()
        const timer = window.setInterval(updateRemainingTime, 1000)
        return () => window.clearInterval(timer)
    }, [booking?.status, booking?.expiresAt])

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
            <main>
                <h1>Không tìm thấy booking</h1>
                <Link to="/">Quay lại trang chủ</Link>
            </main>
        )
    }

    // Backend sử dụng UTC cho expiresAt (LocalDateTime không có timezone).
    const expiresAt = new Date(
        booking.expiresAt.endsWith('Z')
            ? booking.expiresAt
            : `${booking.expiresAt}Z`
    )

    const isExpired = expiresAt.getTime() <= Date.now()

    const canPay =
        booking.status === 'PENDING' && !isExpired

    if (expiredNotice) {
        return (
            <main role="alert">
                <h1>Đã quá hạn thanh toán</h1>
                <p>Ghế giữ của booking đã được giải phóng. Đang quay lại giao diện đặt vé...</p>
            </main>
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
        return (
            <main>
                <h1>Không thể thanh toán booking</h1>

                <p>
                    Mã booking: {booking.bookingCode}
                </p>

                <p>
                    Trạng thái: {booking.status}
                </p>

                <p>
                    {isExpired
                        ? 'Booking đã hết hạn thanh toán.'
                        : 'Booking không còn ở trạng thái chờ thanh toán.'}
                </p>

                <Link to={`/bookings/${booking.id}`}>
                    Quay lại chi tiết booking
                </Link>
            </main>
        )
    }

    return (
        <main className="checkout-page">
            <h1>Thanh toán booking</h1>
            {remainingSeconds !== null && (
                <p role="timer" aria-live="polite">
                    Thời gian còn lại: {Math.floor(remainingSeconds / 60)} phút{' '}
                    {remainingSeconds % 60} giây
                </p>
            )}

            <section>
                <h2>Thông tin booking</h2>

                <p>Mã booking: {booking.bookingCode}</p>

                <p>
                    Tổng tiền:{' '}
                    {booking.totalAmount.toLocaleString('vi-VN')} VND
                </p>

                <p>
                    Hạn thanh toán:{' '}
                    {expiresAt.toLocaleString('vi-VN')}
                </p>
            </section>

            <section>
                <h2>Chọn phương thức thanh toán</h2>

                <label>
                    <input
                        type="radio"
                        name="paymentMethod"
                        value="VNPAY"
                        checked={paymentMethod === 'VNPAY'}
                        onChange={() => setPaymentMethod('VNPAY')}
                    />
                    VNPay
                </label>

                <label>
                    <input
                        type="radio"
                        name="paymentMethod"
                        value="MOMO"
                        checked={paymentMethod === 'MOMO'}
                        onChange={() => setPaymentMethod('MOMO')}
                    />
                    MoMo
                </label>
            </section>

            {createPayment.isError && (
                <p role="alert">
                    Không thể khởi tạo thanh toán. Vui lòng thử lại.
                </p>
            )}

            {createPayment.isSuccess && !createPayment.data.paymentUrl && (
                <p role="alert">
                    Backend không trả về đường dẫn thanh toán.
                </p>
            )}

            <button
                type="button"
                onClick={handlePayment}
                disabled={createPayment.isPending}
            >
                {createPayment.isPending
                    ? 'Đang khởi tạo thanh toán...'
                    : 'Thanh toán ngay'}
            </button>

            <p>
                <Link to={`/bookings/${booking.id}`}>
                    Quay lại chi tiết booking
                </Link>
            </p>
        </main>
    )
}
