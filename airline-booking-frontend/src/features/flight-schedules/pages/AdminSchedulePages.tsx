import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Alert, App, Button, Card, Descriptions, Form, Input, InputNumber, Modal, Popconfirm, Select, Space, Table } from 'antd'
import { Link, useNavigate, useParams } from 'react-router'
import { adminScheduleApi } from '../api/admin-schedule.api'
import type { FlightScheduleRequest, FlightScheduleResponse, ScheduleSeatResponse } from '../types/flight-schedule.dto'
import type { FlightScheduleStatus } from '../types/flight-schedule.enums'
import { canTransitionSchedule } from '../utils/scheduleRules'
import { flightApi } from '../../flights/api/flight.api'
import { aircraftApi } from '../../aircrafts/api/aircraft.api'
import { PageHeader } from '../../../components/ui/PageHeader'
import { SeatLayout } from '../../management/components/SeatLayout'
import { adminPath, dateTime, emptyTable, money, ResourceActions, ResourceState, SaveError, StatusTag, statusLabels, validId } from '../../management/components/AdminResource'

const root = adminPath('flight-schedules')
const statuses: FlightScheduleStatus[] = ['SCHEDULED', 'BOARDING', 'DEPARTED', 'COMPLETED', 'CANCELLED']
const statusOptions = statuses.map(value => ({ value, label: statusLabels[value] }))
function useSchedule(id?: string) {
  return useQuery({ queryKey: ['admin-schedules', id], queryFn: () => adminScheduleApi.get(id!), enabled: validId(id) })
}
function ScheduleDescription({ schedule }: { schedule: FlightScheduleResponse }) {
  return <Descriptions bordered column={{ xs: 1, md: 2 }} items={[
    { key: 'flight', label: 'Tuyến bay', children: <Link to={adminPath('flights', schedule.flightId)}>{schedule.flightNumber} · {schedule.departureAirportCode} – {schedule.arrivalAirportCode}</Link> },
    { key: 'aircraft', label: 'Máy bay', children: <Link to={adminPath('aircrafts', schedule.aircraftId)}>{schedule.aircraftRegistration}</Link> },
    { key: 'departure', label: 'Giờ khởi hành', children: dateTime(schedule.departureTime) },
    { key: 'arrival', label: 'Giờ đến', children: dateTime(schedule.arrivalTime) },
    { key: 'price', label: 'Giá vé cơ bản', children: money(schedule.basePrice) },
    { key: 'status', label: 'Trạng thái', children: <StatusTag value={schedule.status} /> },
  ]} />
}
export function AdminScheduleListPage() {
  const [flightId, setFlightId] = useState<string>()
  const [aircraftId, setAircraftId] = useState<string>()
  const [status, setStatus] = useState<FlightScheduleStatus>()
  const [page, setPage] = useState(1)
  const query = useQuery({ queryKey: ['admin-schedules', { flightId, aircraftId, status }], queryFn: () => adminScheduleApi.list({ flightId, aircraftId, status }) })
  const flights = useQuery({ queryKey: ['admin-flights', 'options'], queryFn: () => flightApi.list() })
  const aircrafts = useQuery({ queryKey: ['aircrafts', 'list'], queryFn: () => aircraftApi.list() })
  return <><PageHeader eyebrow="Quản lý khai thác" title="Danh sách lịch bay" description="Theo dõi lịch khởi hành, máy bay và tình trạng khai thác."
    actions={<Link to={`${root}/new`}><Button type="primary">Tạo lịch bay</Button></Link>} />
    <Card><div className="admin-toolbar">
      <Select aria-label="Lọc tuyến bay" placeholder="Tất cả tuyến bay" allowClear showSearch optionFilterProp="label" value={flightId} loading={flights.isFetching}
        options={flights.data?.map(flight => ({ value: flight.id, label: `${flight.flightNumber} · ${flight.departureAirportCode} – ${flight.arrivalAirportCode}` }))}
        onChange={value => { setFlightId(value); setPage(1) }} />
      <Select aria-label="Lọc máy bay" placeholder="Tất cả máy bay" allowClear showSearch optionFilterProp="label" value={aircraftId} loading={aircrafts.isFetching}
        options={aircrafts.data?.map(aircraft => ({ value: aircraft.id, label: aircraft.registrationNo }))} onChange={value => { setAircraftId(value); setPage(1) }} />
      <Select aria-label="Lọc trạng thái lịch bay" placeholder="Tất cả trạng thái" allowClear value={status} options={statusOptions} onChange={value => { setStatus(value); setPage(1) }} />
    </div>
      {flights.isError && <SaveError error={flights.error} />}{aircrafts.isError && <SaveError error={aircrafts.error} />}
      <ResourceState query={query}><Table<FlightScheduleResponse> rowKey="id" dataSource={query.data} loading={query.isFetching} scroll={{ x: 1200 }} locale={emptyTable}
        pagination={{ current: page, onChange: setPage, pageSize: 10, showSizeChanger: false }} columns={[
          { title: 'Chuyến bay', dataIndex: 'flightNumber', render: (value, row) => <Link to={adminPath('flight-schedules', row.id)}>{value}<br />{row.departureAirportCode} – {row.arrivalAirportCode}</Link> },
          { title: 'Máy bay', dataIndex: 'aircraftRegistration' },
          { title: 'Khởi hành', dataIndex: 'departureTime', render: dateTime }, { title: 'Đến', dataIndex: 'arrivalTime', render: dateTime },
          { title: 'Giá cơ bản', dataIndex: 'basePrice', render: money }, { title: 'Trạng thái', dataIndex: 'status', render: value => <StatusTag value={value} /> },
          { title: 'Thao tác', render: (_, row) => <ResourceActions resource="flight-schedules" id={row.id} seats /> },
        ]} /></ResourceState></Card></>
}
export function AdminScheduleDetailPage() {
  const { id } = useParams()
  const query = useSchedule(id)
  return <><Link to={root}>Quay lại danh sách lịch bay</Link><ResourceState query={query} invalid={!validId(id)}>{query.data && <>
    <PageHeader eyebrow="Quản lý lịch bay" title={`Lịch bay ${query.data.flightNumber}`} actions={<Space wrap>
      <Link to={adminPath('flight-schedules', id, '/seats')}><Button>Ghế và giá vé</Button></Link>
      <Link to={adminPath('flight-schedules', id, '/edit')}><Button type="primary">Sửa lịch bay</Button></Link></Space>} />
    <Card><ScheduleDescription schedule={query.data} /></Card></>}</ResourceState></>
}
function ScheduleForm({ initial }: { initial?: FlightScheduleResponse }) {
  const navigate = useNavigate()
  const client = useQueryClient()
  const { message } = App.useApp()
  const flights = useQuery({ queryKey: ['admin-flights', 'active'], queryFn: () => flightApi.list({ status: 'ACTIVE' }) })
  const aircrafts = useQuery({ queryKey: ['aircrafts', 'list'], queryFn: () => aircraftApi.list() })
  const mutation = useMutation({ mutationFn: (values: FlightScheduleRequest) => initial ? adminScheduleApi.update(initial.id, values) : adminScheduleApi.create(values),
    onSuccess: async schedule => { await client.invalidateQueries({ queryKey: ['admin-schedules'] }); void message.success(initial ? 'Đã cập nhật thông tin lịch bay.' : 'Đã tạo lịch bay và ghế theo máy bay.'); navigate(adminPath('flight-schedules', schedule.id)) } })
  return <ResourceState query={flights}><ResourceState query={aircrafts}><Card className="admin-form-card"><SaveError error={mutation.error} />
      <Form<FlightScheduleRequest> layout="vertical" initialValues={initial} disabled={mutation.isPending} onFinish={values => mutation.mutate(values)}>
        <Form.Item label="Tuyến bay" name="flightId" rules={[{ required: true, message: 'Chọn tuyến bay.' }]}>
          <Select showSearch optionFilterProp="label" placeholder="Chọn tuyến bay đang hoạt động" options={flights.data?.map(flight => ({ value: flight.id,
            label: `${flight.flightNumber} · ${flight.departureAirportCode} – ${flight.arrivalAirportCode}` }))} /></Form.Item>
        <Form.Item label="Máy bay" name="aircraftId" extra="Máy bay cần có ít nhất một ghế vật lý và không trùng giờ khai thác." rules={[{ required: true, message: 'Chọn máy bay.' }]}>
          <Select showSearch optionFilterProp="label" placeholder="Chọn máy bay đang hoạt động" options={aircrafts.data?.filter(aircraft => aircraft.status === 'ACTIVE').map(aircraft => ({ value: aircraft.id, label: aircraft.registrationNo }))} /></Form.Item>
        <Form.Item label="Giờ khởi hành" name="departureTime" rules={[{ required: true, message: 'Chọn giờ khởi hành.' }]}><Input type="datetime-local" /></Form.Item>
        <Form.Item label="Giờ đến" name="arrivalTime" dependencies={['departureTime']} rules={[{ required: true, message: 'Chọn giờ đến.' },
          ({ getFieldValue }) => ({ validator(_, value) { return !value || !getFieldValue('departureTime') || new Date(value) > new Date(getFieldValue('departureTime'))
            ? Promise.resolve() : Promise.reject(new Error('Giờ đến phải sau giờ khởi hành.')) } }),
        ]}><Input type="datetime-local" /></Form.Item>
        <Form.Item label="Giá vé cơ bản (VND)" name="basePrice" rules={[{ required: true, message: 'Nhập giá vé cơ bản.' }]}>
          <InputNumber min={0} max={9999999999999.99} precision={2} step={1000} style={{ width: '100%' }} /></Form.Item>
        <Space><Button type="primary" htmlType="submit" loading={mutation.isPending}>{initial ? 'Lưu thông tin lịch bay' : 'Tạo lịch bay'}</Button><Button onClick={() => navigate(initial ? adminPath('flight-schedules', initial.id) : root)}>Hủy</Button></Space>
      </Form></Card></ResourceState></ResourceState>
}
export function AdminScheduleCreatePage() {
  return <><Link to={root}>Quay lại danh sách lịch bay</Link><PageHeader eyebrow="Quản lý lịch bay" title="Tạo lịch bay" description="Giá cơ bản được áp dụng cho các ghế khi tạo lịch." /><ScheduleForm /></>
}
export function AdminScheduleEditPage() {
  const { id } = useParams()
  const query = useSchedule(id)
  const [next, setNext] = useState<FlightScheduleStatus>()
  const client = useQueryClient()
  const navigate = useNavigate()
  const { message } = App.useApp()
  const mutation = useMutation({ mutationFn: (status: FlightScheduleStatus) => adminScheduleApi.updateStatus(id!, status),
    onSuccess: async () => { await client.invalidateQueries({ queryKey: ['admin-schedules'] }); void message.success('Đã cập nhật lịch bay.'); navigate(adminPath('flight-schedules', id)) } })
  const allowed = query.data ? statuses.filter(status => canTransitionSchedule(query.data!.status, status)) : []
  return <><Link to={adminPath('flight-schedules', id)}>Quay lại chi tiết lịch bay</Link><PageHeader eyebrow="Quản lý lịch bay" title="Sửa lịch bay" description="Cập nhật trạng thái theo tiến trình khai thác chuyến bay." />
    <ResourceState query={query} invalid={!validId(id)}>{query.data && <Card>
      <ScheduleDescription schedule={query.data} /><div className="admin-status-actions"><SaveError error={mutation.error} />
        {allowed.length ? <><p>Trạng thái mới</p><Space wrap><Select aria-label="Trạng thái mới" placeholder="Chọn trạng thái" value={allowed.includes(next!) ? next : undefined}
          options={allowed.map(value => ({ value, label: statusLabels[value] }))} onChange={setNext} disabled={mutation.isPending} style={{ minWidth: 220 }} />
          <Popconfirm title={next === 'CANCELLED' ? 'Xác nhận hủy lịch bay?' : 'Xác nhận thay đổi trạng thái?'}
            description={next === 'CANCELLED' ? 'Chỉ có thể hủy lịch bay không còn booking đang hoạt động.' : undefined}
            okText="Xác nhận" cancelText="Hủy" disabled={!next || !allowed.includes(next) || mutation.isPending}
            onConfirm={() => mutation.mutateAsync(next!).then(() => undefined).catch(() => undefined)}>
            <Button type="primary" disabled={!next || !allowed.includes(next)} loading={mutation.isPending}>Lưu thay đổi</Button></Popconfirm></Space></>
          : <Alert type="info" showIcon title="Lịch bay đã kết thúc, không thể đổi trạng thái." />}
      </div></Card>}</ResourceState>
    {query.data?.status === 'SCHEDULED' && <section className="admin-status-actions"><h2>Thông tin lịch bay</h2>
      <p className="muted">Chỉ sửa thông tin khi chưa có booking. Khi đổi máy bay, danh sách ghế được tạo lại. Nếu giữ máy bay, giá từng ghế được giữ nguyên.</p>
      <ScheduleForm key={query.data.id} initial={query.data} /></section>}
  </>
}
export function AdminScheduleSeatsPage() {
  const { id } = useParams()
  const schedule = useSchedule(id)
  const query = useQuery({ queryKey: ['admin-schedules', id, 'seats'], queryFn: () => adminScheduleApi.seats(id!), enabled: validId(id) && schedule.isSuccess })
  const [status, setStatus] = useState<string>()
  const [seatClass, setSeatClass] = useState<string>()
  const [editing, setEditing] = useState<ScheduleSeatResponse>()
  const [price, setPrice] = useState<number | null>(null)
  const client = useQueryClient()
  const { message } = App.useApp()
  const mutation = useMutation({ mutationFn: () => adminScheduleApi.updateSeatPrice(id!, editing!.id, price!),
    onSuccess: async () => { await client.invalidateQueries({ queryKey: ['admin-schedules', id, 'seats'] }); setEditing(undefined); void message.success('Đã cập nhật giá ghế.') } })
  const seats = (query.data ?? []).filter(seat => (!status || seat.status === status) && (!seatClass || seat.seatClass === seatClass))
  return <><Link to={adminPath('flight-schedules', id)}>Quay lại chi tiết lịch bay</Link><PageHeader eyebrow="Quản lý lịch bay" title="Ghế và giá vé theo lịch bay"
    description={schedule.data ? `${schedule.data.flightNumber} · ${schedule.data.aircraftRegistration} · ${dateTime(schedule.data.departureTime)}` : undefined} />
    <ResourceState query={schedule} invalid={!validId(id)}><ResourceState query={query}>
      <div className="admin-seat-summary">{['AVAILABLE', 'HELD', 'BOOKED'].map(value => <Card key={value} size="small"><span>{statusLabels[value]}</span>
        <strong>{query.data?.filter(seat => seat.status === value).length ?? 0}</strong></Card>)}</div>
      <Card><div className="admin-toolbar"><Select aria-label="Lọc trạng thái ghế" allowClear placeholder="Tất cả trạng thái ghế" value={status} onChange={setStatus}
        options={['AVAILABLE', 'HELD', 'BOOKED'].map(value => ({ value, label: statusLabels[value] }))} />
        <Select aria-label="Lọc hạng ghế" allowClear placeholder="Tất cả hạng ghế" value={seatClass} onChange={setSeatClass}
          options={[...new Set(query.data?.map(seat => seat.seatClass))].map(value => ({ value, label: statusLabels[value] ?? value }))} /></div>
        <SeatLayout seats={seats} />
        <Table<ScheduleSeatResponse> rowKey="id" dataSource={seats} scroll={{ x: 550 }} locale={emptyTable} pagination={{ pageSize: 20, showSizeChanger: false }} columns={[
          { title: 'Số ghế', dataIndex: 'seatNumber', sorter: (a, b) => a.seatNumber.localeCompare(b.seatNumber, undefined, { numeric: true }), defaultSortOrder: 'ascend' },
          { title: 'Hạng ghế', dataIndex: 'seatClass', render: value => statusLabels[value] ?? value },
          { title: 'Giá vé', dataIndex: 'price', render: money }, { title: 'Trạng thái', dataIndex: 'status', render: value => <StatusTag value={value} /> },
          { title: 'Thao tác', render: (_, seat) => <Button size="small" disabled={seat.status !== 'AVAILABLE' || schedule.data?.status !== 'SCHEDULED'}
            onClick={() => { mutation.reset(); setEditing(seat); setPrice(seat.price) }}>Sửa giá</Button> },
        ]} /></Card>
        <Modal title={`Cập nhật giá ghế ${editing?.seatNumber ?? ''}`} open={Boolean(editing)} okText="Lưu giá vé" cancelText="Hủy"
          confirmLoading={mutation.isPending} okButtonProps={{ disabled: price === null || price < 0 }} cancelButtonProps={{ disabled: mutation.isPending }}
          closable={!mutation.isPending} mask={{ closable: !mutation.isPending }} onCancel={() => { if (!mutation.isPending) setEditing(undefined) }} onOk={() => mutation.mutate()}>
          <SaveError error={mutation.error} /><p><label htmlFor="seat-price">Giá vé (VND)</label></p>
          <InputNumber id="seat-price" min={0} max={9999999999999.99} precision={2} value={price} onChange={setPrice} disabled={mutation.isPending} style={{ width: '100%' }} />
        </Modal>
    </ResourceState></ResourceState></>
}
