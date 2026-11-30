import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { App, Button, Card, Descriptions, Form, Input, Popconfirm, Select, Space, Table } from 'antd'
import { Link, useNavigate, useParams } from 'react-router'
import { airportApi } from '../api/airport.api'
import type { AirportRequest, AirportResponse } from '../types/airport.dto'
import type { AirportStatus } from '../types/airport.enums'
import { PageHeader } from '../../../components/ui/PageHeader'
import { adminPath, emptyTable, requiredText, ResourceActions, ResourceState, SaveError, StatusTag, statusLabels, validId } from '../../management/components/AdminResource'

const root = adminPath('airports')
const statuses: AirportStatus[] = ['ACTIVE', 'BLOCKED', 'DELETED']
const options = statuses.map(value => ({ value, label: statusLabels[value] }))
function useAdminAirport(id?: string) {
  return useQuery({ queryKey: ['admin-airports', id], queryFn: () => airportApi.get(id!), enabled: validId(id) })
}
export function AdminAirportListPage() {
  const [keyword, setKeyword] = useState('')
  const [status, setStatus] = useState<AirportStatus>()
  const [page, setPage] = useState(1)
  const query = useQuery({ queryKey: ['admin-airports', { keyword, status }], queryFn: () => airportApi.list({ keyword, status }) })
  return <><PageHeader eyebrow="Quản lý khai thác" title="Danh sách sân bay" description="Quản lý sân bay và các điểm đến trong mạng lưới."
    actions={<Link to={`${root}/new`}><Button type="primary">Thêm sân bay</Button></Link>} />
    <Card><div className="admin-toolbar"><Input.Search placeholder="Mã, tên sân bay, thành phố…" aria-label="Tìm sân bay" allowClear
      onSearch={value => { setKeyword(value.trim()); setPage(1) }} />
      <Select aria-label="Lọc trạng thái sân bay" placeholder="Tất cả trạng thái" allowClear options={options} value={status}
        onChange={value => { setStatus(value); setPage(1) }} /></div>
      <ResourceState query={query}><Table<AirportResponse> rowKey="id" dataSource={query.data} loading={query.isFetching} scroll={{ x: 850 }} locale={emptyTable}
        pagination={{ current: page, onChange: setPage, pageSize: 10, showSizeChanger: false }} columns={[
          { title: 'Mã sân bay', dataIndex: 'code', render: (value, row) => <Link to={adminPath('airports', row.id)}>{value}</Link> },
          { title: 'Tên sân bay', dataIndex: 'name' }, { title: 'Thành phố', dataIndex: 'city' }, { title: 'Quốc gia', dataIndex: 'country' },
          { title: 'Trạng thái', dataIndex: 'status', render: value => <StatusTag value={value} /> },
          { title: 'Thao tác', render: (_, row) => <ResourceActions resource="airports" id={row.id} /> },
        ]} /></ResourceState></Card></>
}
export function AdminAirportDetailPage() {
  const { id } = useParams()
  const query = useAdminAirport(id)
  const client = useQueryClient()
  const { message } = App.useApp()
  const mutation = useMutation({ mutationFn: (status: AirportStatus) => airportApi.updateStatus(id!, { status }),
    onSuccess: async () => { await client.invalidateQueries({ queryKey: ['admin-airports'] }); await client.invalidateQueries({ queryKey: ['airports'] }); void message.success('Đã cập nhật trạng thái sân bay.') } })
  return <><Link to={root}>Quay lại danh sách sân bay</Link><ResourceState query={query} invalid={!validId(id)}>{query.data && <>
    <PageHeader eyebrow="Quản lý sân bay" title={`${query.data.code} · ${query.data.name}`}
      actions={<Link to={adminPath('airports', id, '/edit')}><Button type="primary">Chỉnh sửa sân bay</Button></Link>} />
    <Card><Descriptions bordered column={{ xs: 1, md: 2 }} items={[
      { key: 'code', label: 'Mã sân bay', children: query.data.code }, { key: 'name', label: 'Tên sân bay', children: query.data.name },
      { key: 'city', label: 'Thành phố', children: query.data.city || '—' }, { key: 'country', label: 'Quốc gia', children: query.data.country || '—' },
      { key: 'status', label: 'Trạng thái', children: <StatusTag value={query.data.status} /> },
    ]} /><div className="admin-status-actions"><p>Đổi trạng thái sân bay</p><SaveError error={mutation.error} /><Space wrap>
      {statuses.filter(value => value !== query.data!.status).map(value => <Popconfirm key={value} title={`Chuyển sang “${statusLabels[value]}”?`}
        onConfirm={() => mutation.mutateAsync(value).then(() => undefined).catch(() => undefined)} okText="Xác nhận" cancelText="Hủy">
        <Button danger={value === 'DELETED'} disabled={mutation.isPending}>{statusLabels[value]}</Button></Popconfirm>)}
    </Space></div></Card></>}</ResourceState></>
}
export function AdminAirportFormPage() {
  const { id } = useParams()
  const edit = Boolean(id)
  const query = useAdminAirport(id)
  const navigate = useNavigate()
  const client = useQueryClient()
  const { message } = App.useApp()
  const mutation = useMutation({ mutationFn: (values: AirportRequest) => edit ? airportApi.replace(id!, values) : airportApi.create(values),
    onSuccess: async airport => {
      await client.invalidateQueries({ queryKey: ['admin-airports'] }); await client.invalidateQueries({ queryKey: ['airports'] })
      void message.success(edit ? 'Đã cập nhật sân bay.' : 'Đã thêm sân bay.')
      navigate(adminPath('airports', airport.id))
    } })
  const form = <Card className="admin-form-card"><SaveError error={mutation.error} /><Form<AirportRequest> key={query.data?.id ?? 'new'} layout="vertical"
    initialValues={query.data} disabled={mutation.isPending} onFinish={values => mutation.mutate(Object.fromEntries(Object.entries(values).map(([key, value]) => [key, value.trim()])) as unknown as AirportRequest)}>
    <Form.Item label="Mã sân bay" name="code" rules={[{ required: true, pattern: /^[A-Za-z]{3}$/, message: 'Nhập đúng 3 chữ cái (ví dụ: SGN).' }]}>
      <Input maxLength={3} disabled={edit || mutation.isPending} placeholder="SGN" /></Form.Item>
    <Form.Item label="Tên sân bay" name="name" rules={requiredText}><Input maxLength={150} /></Form.Item>
    <Form.Item label="Thành phố" name="city" rules={requiredText}><Input maxLength={100} /></Form.Item>
    <Form.Item label="Quốc gia" name="country" rules={requiredText}><Input maxLength={100} /></Form.Item>
    <Space><Button type="primary" htmlType="submit" loading={mutation.isPending}>{edit ? 'Lưu thay đổi' : 'Thêm sân bay'}</Button>
      <Button onClick={() => navigate(edit ? adminPath('airports', id) : root)}>Hủy</Button></Space>
  </Form></Card>
  return <><Link to={edit ? adminPath('airports', id) : root}>Quay lại</Link><PageHeader eyebrow="Quản lý sân bay" title={edit ? 'Cập nhật sân bay' : 'Thêm sân bay'} />
    {edit ? <ResourceState query={query} invalid={!validId(id)}>{form}</ResourceState> : form}</>
}
