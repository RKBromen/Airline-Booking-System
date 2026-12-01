
import { useParams, Link } from 'react-router'
import {
    Alert,
    Card,
    Divider,
    Empty,
    List,
    Spin,
    Tag,
    Typography,
} from 'antd'
import { useBookingPayments } from '../hooks/useBookingPayments'
import { routeTo } from '../../../app/router/paths'

const { Title, Text } = Typography


function formatCurrency(amount: number) {
    return `${amount.toLocaleString('vi-VN')} ₫`
}

function formatDateTime(value: string | null) {
    if (!value) return 'Chưa thanh toán'

    return new Date(value).toLocaleString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    })
}

function getPaymentStatus(status: string) {
    const statusMap: Record<string, { label: string; color: string }> = {
        PENDING: { label: 'Đang xử lý', color: 'processing' },
        SUCCESS: { label: 'Thành công', color: 'success' },
        FAILED: { label: 'Thất bại', color: 'error' },
        REFUNDED: { label: 'Đã hoàn tiền', color: 'warning' },
    }

    return statusMap[status] ?? {
        label: status,
        color: 'default',
    }
}

function getPaymentMethod(method: string) {
    const methodMap: Record<string, string> = {
        VNPAY: 'VNPay',
        MOMO: 'MoMo',
        CREDIT_CARD: 'Thẻ tín dụng',
        BANK_TRANSFER: 'Chuyển khoản ngân hàng',
    }

    return methodMap[method] ?? method
}


export function BookingPaymentsPage() {
    const { bookingId } = useParams<{ bookingId: string }>()

    const {
        data: payments,
        isPending,
        isError,
        error,
    } = useBookingPayments(bookingId ?? '')

    if (isPending) {
        return (
            <div style={{ textAlign: 'center', padding: 40 }}>
                <Spin size="large" tip="Đang tải lịch sử thanh toán..." />
            </div>
        )
    }

    if (isError) {
        console.error('Get payment history failed:', error)

        return (
            <Card>
                <Alert
                    type="error"
                    showIcon
                    message="Không thể tải lịch sử thanh toán"
                    description="Vui lòng thử lại sau."
                />
            </Card>
        )
    }

    return (
        <Card>
            <Title level={3}>Lịch sử thanh toán</Title>

            <Text type="secondary">
                Các giao dịch thanh toán của booking này.
            </Text>

            {!payments || payments.length === 0 ? (
                <Empty
                    description="Booking chưa có giao dịch thanh toán."
                />
            ) : (
                <List
                    dataSource={payments}
                    rowKey="id"
                    renderItem={(payment, index) => {
                        const status = getPaymentStatus(payment.status)

                        return (
                            <List.Item>
                                <Card style={{ width: '100%' }}>
                                    <Title level={5}>
                                        Giao dịch #{index + 1}
                                    </Title>

                                    <Tag color={status.color}>
                                        {status.label}
                                    </Tag>

                                    <Divider />

                                    <p>
                                        <Text type="secondary">Phương thức: </Text>
                                        <Text strong>
                                            {getPaymentMethod(payment.paymentMethod)}
                                        </Text>
                                    </p>

                                    <p>
                                        <Text type="secondary">Số tiền: </Text>
                                        <Text strong>
                                            {formatCurrency(payment.amount)}
                                        </Text>
                                    </p>

                                    <p>
                                        <Text type="secondary">Ngày tạo: </Text>
                                        {formatDateTime(payment.createdAt)}
                                    </p>

                                    <p>
                                        <Text type="secondary">Ngày thanh toán: </Text>
                                        {formatDateTime(payment.paidAt)}
                                    </p>
                                </Card>
                            </List.Item>
                        )
                    }}
                />
            )}

            <div style={{ marginTop: 24 }}>
                <Link to={routeTo.bookingDetail(bookingId ?? '')}>
                    Quay lại chi tiết booking
                </Link>
            </div>
        </Card>
    )
}
