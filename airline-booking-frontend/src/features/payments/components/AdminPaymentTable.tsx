
import { Table, Tag } from 'antd'
import type { TableColumnsType } from 'antd'
import { Link } from 'react-router'
import type { AdminPaymentDTO } from '../types/payment.dto'
import type { PaymentMethod, PaymentStatus } from '../types/payment.enums'
import { routeTo } from '../../../app/router/paths'
import { EmptyState } from '../../../components/ui/EmptyState'

const statusConfig: Record<PaymentStatus, { label: string; color: string }> = {
    PENDING: { label: 'Chờ thanh toán', color: 'processing' },
    SUCCESS: { label: 'Thành công', color: 'success' },
    FAILED: { label: 'Thất bại', color: 'error' },
    REFUNDED: { label: 'Đã hoàn tiền', color: 'warning' },
}

const methodLabels: Record<PaymentMethod, string> = {
    VNPAY: 'VNPay',
    MOMO: 'MoMo',
    CREDIT_CARD: 'Thẻ tín dụng',
    BANK_TRANSFER: 'Chuyển khoản',
}

const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND',
    }).format(amount)

const formatDate = (value: string | null) => {
    if (!value) return '—'

    return new Intl.DateTimeFormat('vi-VN', {
        dateStyle: 'short',
        timeStyle: 'short',
    }).format(new Date(value))
}

const columns: TableColumnsType<AdminPaymentDTO> = [
    {
        title: 'Mã giao dịch',
        dataIndex: 'transactionId',
        key: 'transactionId',
        render: (value: string | null) => value || '—',
    },
    {
        title: 'Mã booking',
        dataIndex: 'bookingCode',
        key: 'bookingCode',
    },
    {
        title: 'Phương thức',
        dataIndex: 'paymentMethod',
        key: 'paymentMethod',
        render: (method: PaymentMethod) => methodLabels[method],
    },
    {
        title: 'Số tiền',
        dataIndex: 'amount',
        key: 'amount',
        align: 'right',
        render: (amount: number) => formatCurrency(amount),
    },
    {
        title: 'Trạng thái',
        dataIndex: 'status',
        key: 'status',
        render: (status: PaymentStatus) => (
            <Tag color={statusConfig[status].color}>
                {statusConfig[status].label}
            </Tag>
        ),
    },
    {
        title: 'Ngày tạo',
        dataIndex: 'createdAt',
        key: 'createdAt',
        render: (value: string) => formatDate(value),
    },
    {
        title: 'Ngày thanh toán',
        dataIndex: 'paidAt',
        key: 'paidAt',
        render: (value: string | null) => formatDate(value),
    },
    {
        title: 'Chi tiết',
        key: 'detail',
        render: (_, payment) => (
            <Link
                to={routeTo.adminPaymentDetail(payment.id)}
                aria-label={`Xem giao dịch ${payment.id}`}
            >
                Xem chi tiết →
            </Link>
        ),
    },
]

interface AdminPaymentTableProps {
    data: AdminPaymentDTO[]
    loading: boolean
    page: number
    pageSize: number
    total: number
    onPageChange: (page: number) => void
}

export function AdminPaymentTable({
    data,
    loading,
    page,
    pageSize,
    total,
    onPageChange,
}: AdminPaymentTableProps) {
    return (
        <Table
            rowKey="id"
            columns={columns}
            dataSource={data}
            loading={loading}
            scroll={{ x: 1100 }}
            locale={{
                emptyText: <EmptyState description="Không có giao dịch thanh toán phù hợp." />,
            }}
            pagination={{
                current: page + 1,
                pageSize,
                total,
                onChange: (currentPage) => onPageChange(currentPage - 1),
                showSizeChanger: false,
                responsive: true,
                showTotal: (count) => `${count} giao dịch`,
            }}
        />
    )
}
