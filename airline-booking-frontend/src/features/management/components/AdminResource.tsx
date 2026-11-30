import type { PropsWithChildren } from 'react'
import type { UseQueryResult } from '@tanstack/react-query'
import { Alert, Button, Card, Empty, Result, Space, Tag } from 'antd'
import { Link } from 'react-router'
import { ErrorMessage } from '../../../components/ui/ErrorMessage'
import { normalizeApiError } from '../../../shared/api/apiError'

export const adminPath = (resource: string, id?: string, suffix = '') =>
  `/admin/${resource}${id ? `/${encodeURIComponent(id)}` : ''}${suffix}`
export const validId = (id?: string) => Boolean(id && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id))
export const money = (value: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value)
export const dateTime = (value: string) => new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(value))
export const statusLabels: Record<string, string> = {
  ACTIVE: 'Hoạt động', INACTIVE: 'Ngừng hoạt động', BLOCKED: 'Đã khóa', DELETED: 'Đã xóa',
  SCHEDULED: 'Đã lên lịch', BOARDING: 'Đang lên máy bay', DEPARTED: 'Đã khởi hành', COMPLETED: 'Hoàn thành', CANCELLED: 'Đã hủy',
  AVAILABLE: 'Còn trống', HELD: 'Đang giữ', BOOKED: 'Đã đặt',
  ECONOMY: 'Phổ thông', PREMIUM_ECONOMY: 'Phổ thông đặc biệt', BUSINESS: 'Thương gia', FIRST: 'Hạng nhất',
}
export function StatusTag({ value }: { value: string }) {
  const color = ['ACTIVE', 'AVAILABLE', 'COMPLETED'].includes(value) ? 'green'
    : ['CANCELLED', 'DELETED', 'BLOCKED'].includes(value) ? 'red' : 'blue'
  return <Tag color={color}>{statusLabels[value] ?? value}</Tag>
}
export function ResourceState<T>({ query, invalid = false, children }: PropsWithChildren<{ query: UseQueryResult<T>; invalid?: boolean }>) {
  if (invalid || (query.isError && [400, 404].includes(normalizeApiError(query.error).status))) {
    return <Result status="404" title="Không tìm thấy dữ liệu" subTitle="Dữ liệu không tồn tại hoặc đường dẫn không hợp lệ." />
  }
  if (query.isPending) return <Card loading aria-label="Đang tải dữ liệu" />
  if (query.isError) return <ErrorMessage error={query.error} onRetry={() => { void query.refetch() }} retrying={query.isFetching} />
  return children
}
export function SaveError({ error }: { error: unknown }) {
  return error ? <Alert className="form-error" type="error" showIcon title={normalizeApiError(error).detail} /> : null
}
export function ResourceActions({ resource, id, seats = false }: { resource: string; id: string; seats?: boolean }) {
  return <Space wrap><Link to={adminPath(resource, id)}><Button size="small">Chi tiết</Button></Link>
    <Link to={adminPath(resource, id, '/edit')}><Button size="small">Chỉnh sửa</Button></Link>
    {seats && <Link to={adminPath(resource, id, '/seats')}><Button size="small">Ghế và giá vé</Button></Link>}</Space>
}
export const emptyTable = { emptyText: <Empty description="Không có dữ liệu phù hợp" /> }
export const requiredText = [{ required: true, whitespace: true, message: 'Vui lòng nhập thông tin.' }]
