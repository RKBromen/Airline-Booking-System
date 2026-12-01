import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { App, Button, Card, Descriptions, Form, Input, Popconfirm, Select, Space, Table } from 'antd'
import { Link, useNavigate, useParams } from 'react-router'
import { flightApi } from '../api/flight.api'
import type { FlightRequest, FlightResponse } from '../types/flight.dto'
import type { FlightStatus } from '../types/flight.enums'
import { airportApi } from '../../airports/api/airport.api'
import { PageHeader } from '../../../components/ui/PageHeader'
import { adminPath, emptyTable, requiredText, ResourceActions, ResourceState, SaveError, StatusTag, statusLabels, validId } from '../../management/components/AdminResource'

const root = adminPath('flights')
function useFlight(id?: string) {
  return useQuery({ queryKey: ['admin-flights', id], queryFn: () => flightApi.get(id!), enabled: validId(id) })
}
export function AdminFlightListPage() {
  const [keyword, setKeyword] = useState('')
  const [status, setStatus] = useState<FlightStatus>()
  const [page, setPage] = useState(1)
  const query = useQuery({ queryKey: ['admin-flights', { keyword, status }], queryFn: () => flightApi.list({ keyword, status }) })
  return <><PageHeader eyebrow="Quản lý khai thác" title="Danh sách tuyến bay" description="Quản lý số hiệu và các cặp sân bay đi, đến."
    actions={<Link to={`${root}/new`}><Button type="primary">Thêm tuyến bay</Button></Link>} />
    <Card><div className="admin-toolbar"><Input.Search aria-label="Tìm tuyến bay" placeholder="Số hiệu hoặc mã sân bay…" allowClear
      onSearch={value => { setKeyword(value.trim()); setPage(1) }} />
      <Select aria-label="Lọc trạng thái tuyến bay" placeholder="Tất cả trạng thái" allowClear value={status}
        options={['ACTIVE', 'INACTIVE'].map(value => ({ value, label: statusLabels[value] }))} onChange={value => { setStatus(value); setPage(1) }} /></div>
      <ResourceState query={query}><Table<FlightResponse> rowKey="id" dataSource={query.data} loading={query.isFetching} scroll={{ x: 750 }} locale={emptyTable}
        pagination={{ current: page, onChange: setPage, pageSize: 10, showSizeChanger: false }} columns={[
          { title: 'Số hiệu', dataIndex: 'flightNumber', render: (value, row) => <Link to={adminPath('flights', row.id)}>{value}</Link> },
          { title: 'Sân bay đi', dataIndex: 'departureAirportCode' }, { title: 'Sân bay đến', dataIndex: 'arrivalAirportCode' },
          { title: 'Trạng thái', dataIndex: 'status', render: value => <StatusTag value={value} /> },
          { title: 'Thao tác', render: (_, row) => <ResourceActions resource="flights" id={row.id} /> },
        ]} /></ResourceState></Card></>
}
export function AdminFlightDetailPage() {
  const { id } = useParams()
  const query = useFlight(id)
  const client = useQueryClient()
  const { message } = App.useApp()
  const mutation = useMutation({ mutationFn: (status: FlightStatus) => flightApi.updateStatus(id!, { status }),
    onSuccess: async () => { await client.invalidateQueries({ queryKey: ['admin-flights'] }); void message.success('Đã cập nhật trạng thái tuyến bay.') } })
  return <><Link to={root}>Quay lại danh sách tuyến bay</Link><ResourceState query={query} invalid={!validId(id)}>{query.data && <>
    <PageHeader eyebrow="Quản lý tuyến bay" title={`${query.data.flightNumber} · ${query.data.departureAirportCode} – ${query.data.arrivalAirportCode}`}
      actions={<Link to={adminPath('flights', id, '/edit')}><Button type="primary">Chỉnh sửa tuyến bay</Button></Link>} />
    <Card><Descriptions bordered column={{ xs: 1, md: 2 }} items={[
      { key: 'number', label: 'Số hiệu chuyến bay', children: query.data.flightNumber },
      { key: 'status', label: 'Trạng thái', children: <StatusTag value={query.data.status} /> },
      { key: 'departure', label: 'Sân bay đi', children: <Link to={adminPath('airports', query.data.departureAirportId)}>{query.data.departureAirportCode}</Link> },
      { key: 'arrival', label: 'Sân bay đến', children: <Link to={adminPath('airports', query.data.arrivalAirportId)}>{query.data.arrivalAirportCode}</Link> },
    ]} /><div className="admin-status-actions"><SaveError error={mutation.error} />
      <Popconfirm title={query.data.status === 'ACTIVE' ? 'Ngừng hoạt động tuyến bay này?' : 'Kích hoạt tuyến bay này?'} okText="Xác nhận" cancelText="Hủy"
        onConfirm={() => mutation.mutateAsync(query.data!.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE').then(() => undefined).catch(() => undefined)}>
        <Button loading={mutation.isPending}>{query.data.status === 'ACTIVE' ? 'Ngừng hoạt động' : 'Kích hoạt tuyến bay'}</Button></Popconfirm>
    </div></Card></>}</ResourceState></>
}
export function AdminFlightFormPage() {
  const { id } = useParams()
  const edit = Boolean(id)
  const query = useFlight(id)
  const airports = useQuery({ queryKey: ['admin-airports', 'options'], queryFn: () => airportApi.list() })
  const client = useQueryClient()
  const navigate = useNavigate()
  const { message } = App.useApp()
  const mutation = useMutation({ mutationFn: (values: FlightRequest) => edit ? flightApi.update(id!, values) : flightApi.create(values),
    onSuccess: async flight => { await client.invalidateQueries({ queryKey: ['admin-flights'] }); void message.success(edit ? 'Đã cập nhật tuyến bay.' : 'Đã thêm tuyến bay.'); navigate(adminPath('flights', flight.id)) } })
  const options = airports.data?.map(airport => ({ value: airport.id, label: `${airport.code} · ${airport.name}` }))
  const form = <ResourceState query={airports}><Card className="admin-form-card"><SaveError error={mutation.error} />
    <Form<FlightRequest> layout="vertical" key={query.data?.id ?? 'new'} initialValues={query.data} disabled={mutation.isPending}
      onFinish={values => mutation.mutate({ ...values, flightNumber: values.flightNumber.trim().toUpperCase() })}>
      <Form.Item label="Số hiệu chuyến bay" name="flightNumber" rules={requiredText}><Input maxLength={20} placeholder="VN123" /></Form.Item>
      <Form.Item label="Sân bay đi" name="departureAirportId" rules={[{ required: true, message: 'Chọn sân bay đi.' }]}>
        <Select showSearch optionFilterProp="label" options={options} placeholder="Chọn sân bay đi" /></Form.Item>
      <Form.Item label="Sân bay đến" name="arrivalAirportId" dependencies={['departureAirportId']} rules={[
        { required: true, message: 'Chọn sân bay đến.' }, ({ getFieldValue }) => ({ validator(_, value) {
          return !value || value !== getFieldValue('departureAirportId') ? Promise.resolve() : Promise.reject(new Error('Sân bay đi và đến phải khác nhau.'))
        } }),
      ]}><Select showSearch optionFilterProp="label" options={options} placeholder="Chọn sân bay đến" /></Form.Item>
      <Space><Button type="primary" htmlType="submit" loading={mutation.isPending}>{edit ? 'Lưu thay đổi' : 'Thêm tuyến bay'}</Button>
        <Button onClick={() => navigate(edit ? adminPath('flights', id) : root)}>Hủy</Button></Space>
    </Form></Card></ResourceState>
  return <><Link to={edit ? adminPath('flights', id) : root}>Quay lại</Link><PageHeader eyebrow="Quản lý tuyến bay" title={edit ? 'Cập nhật tuyến bay' : 'Thêm tuyến bay'} />
    {edit ? <ResourceState query={query} invalid={!validId(id)}>{form}</ResourceState> : form}</>
}
