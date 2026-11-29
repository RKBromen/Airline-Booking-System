import { Alert, Button, Card, Descriptions, Spin, Tag } from 'antd'
import { Link, useParams } from 'react-router'
import { PageHeader } from '../../../components/ui/PageHeader'
import { ROUTES } from '../../../app/router/paths'
import { useAdminPaymentDetail } from '../hooks/useAdminPaymentPage'
import type { PaymentMethod, PaymentStatus } from '../types/payment.enums'

const paymentMethodLabels: Record<PaymentMethod, string> = {
    VNPAY: 'VNPay',
    MOMO: 'MoMo',
    CREDIT_CARD: 'Thẻ tín dụng',
    BANK_TRANSFER: 'Chuyển khoản',
}

const paymentStatusLabels: Record<
    PaymentStatus,
    { label: string; color: string }
> = {
    PENDING: { label: 'Chờ thanh toán', color: 'processing' },
    SUCCESS: { label: 'Thành công', color: 'success' },
    FAILED: { label: 'Thất bại', color: 'error' },
    REFUNDED: { label: 'Đã hoàn tiền', color: 'warning' },
}

const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND',
    }).format(amount)

const formatDate = (value: string | null) => {
    if (!value) return 'Chưa có'

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) return value

    return new Intl.DateTimeFormat('vi-VN', {
        dateStyle: 'short',
        timeStyle: 'medium',
    }).format(date)
}

export function AdminPaymentDetailPage() {
    const { id } = useParams()
    const query = useAdminPaymentDetail(id)

    return (
        <>
            <Link className="back-link" to={ROUTES.ADMIN_PAYMENTS}>
                ← Quay lại danh sách thanh toán
            </Link>

            <PageHeader
                title="Chi tiết thanh toán"
                description="Thông tin chi tiết giao dịch thanh toán trong hệ thống."
                eyebrow="Quản lý thanh toán"
                actions={
                    <Link to={ROUTES.ADMIN_PAYMENTS}>
                        <Button>Danh sách thanh toán</Button>
                    </Link>
                }
            />

            {!id && (
                <Alert
                    type="error"
                    showIcon
                    message="ID thanh toán không hợp lệ."
                />
            )}

            {id && query.isLoading && (
                <Card>
                    <Spin tip="Đang tải thông tin thanh toán..." />
                </Card>
            )}

            {id && query.isError && (
                <Alert
                    type="error"
                    showIcon
                    message="Không thể tải thông tin thanh toán."
                    description="Giao dịch không tồn tại hoặc bạn không có quyền truy cập."
                />
            )}

            {query.data && (
                <>
                    <Card title="Thông tin giao dịch" className="payment-detail-card">
                        <Descriptions bordered column={{ xs: 1, sm: 2, md: 2 }}>
                            <Descriptions.Item label="Mã thanh toán">
                                {query.data.id}
                            </Descriptions.Item>

                            <Descriptions.Item label="Mã giao dịch">
                                {query.data.transactionId || 'Chưa có'}
                            </Descriptions.Item>

                            <Descriptions.Item label="Mã booking">
                                {query.data.bookingCode}
                            </Descriptions.Item>

                            <Descriptions.Item label="ID booking">
                                {query.data.bookingId}
                            </Descriptions.Item>

                            <Descriptions.Item label="Phương thức thanh toán">
                                {paymentMethodLabels[query.data.paymentMethod]}
                            </Descriptions.Item>

                            <Descriptions.Item label="Trạng thái">
                                <Tag color={paymentStatusLabels[query.data.status].color}>
                                    {paymentStatusLabels[query.data.status].label}
                                </Tag>
                            </Descriptions.Item>

                            <Descriptions.Item label="Số tiền">
                                <strong>{formatCurrency(query.data.amount)}</strong>
                            </Descriptions.Item>

                            <Descriptions.Item label="Thời gian tạo">
                                {formatDate(query.data.createdAt)}
                            </Descriptions.Item>

                            <Descriptions.Item label="Thời gian thanh toán">
                                {formatDate(query.data.paidAt)}
                            </Descriptions.Item>

                            <Descriptions.Item label="Cập nhật lần cuối">
                                {formatDate(query.data.updatedAt)}
                            </Descriptions.Item>
                        </Descriptions>
                    </Card>
                </>
            )}
        </>
    )
}