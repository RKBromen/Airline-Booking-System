import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Button, Card, Select, Space, Table, Tag } from 'antd'
import type { TableColumnsType } from 'antd'
import { Link, useSearchParams } from 'react-router'
import { ROUTES, routeTo } from '../../../app/router/paths'
import { EmptyState } from '../../../components/ui/EmptyState'
import { ErrorMessage } from '../../../components/ui/ErrorMessage'
import { Loading } from '../../../components/ui/Loading'
import { UserStatusTag } from '../components/UserStatusTag'
import { userApi } from '../api/user.api'
import { queryKeys } from '../../../shared/constants/queryKeys'
import { ROLES, type Role } from '../../auth/types/auth.enums'
import type { UserListParams, UserResponse } from '../types/user.dto'

const roleLabels: Record<Role, string> = {
  CUSTOMER: 'Khách hàng',
  STAFF: 'Nhân viên',
  ADMIN: 'Quản trị viên',
}

const roleOptions = [
  { value: '', label: 'Tất cả vai trò' },
  ...ROLES.map(role => ({ value: role, label: roleLabels[role] })),
]

const dateFormatter = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium' })

export function RolesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const page = Math.max(0, Number(searchParams.get('page') ?? 0) || 0)
  const requestedRole = searchParams.get('role') ?? ''
  const role = ROLES.includes(requestedRole as Role) ? requestedRole as Role : undefined
  const params: UserListParams = { page, size: 10, sort: 'createdAt', ...(role ? { role } : {}) }
  const query = useQuery({ queryKey: queryKeys.users.list(params), queryFn: () => userApi.list(params) })

  const columns = useMemo<TableColumnsType<UserResponse>>(() => [
    {
      title: 'Họ và tên',
      dataIndex: 'fullName',
      render: (name: string, user) => <Link to={routeTo.adminUser(user.id)}>{name}</Link>,
    },
    { title: 'Email', dataIndex: 'email' },
    {
      title: 'Vai trò',
      dataIndex: 'roles',
      render: (roles: Role[]) => <Space wrap>{roles.map(item => <Tag key={item}>{roleLabels[item] ?? item}</Tag>)}</Space>,
    },
    { title: 'Trạng thái', dataIndex: 'status', render: (status: UserResponse['status']) => <UserStatusTag status={status} /> },
    { title: 'Ngày tạo', dataIndex: 'createdAt', render: (value: string) => dateFormatter.format(new Date(value)) },
  ], [])

  const setRoleFilter = (value: string) => setSearchParams(previous => {
    const next = new URLSearchParams(previous)
    next.delete('page')
    if (value) next.set('role', value)
    else next.delete('role')
    return next
  })

  const setPage = (nextPage: number) => setSearchParams(previous => {
    const next = new URLSearchParams(previous)
    if (nextPage <= 0) next.delete('page')
    else next.set('page', String(nextPage))
    return next
  })

  return <>
    <div className="management-page-actions">
      <Link to={ROUTES.ADMIN_USERS}><Button>Danh sách người dùng</Button></Link>
    </div>
    <Card className="admin-list-card">
      <div className="admin-toolbar">
        <label htmlFor="user-role-filter">Lọc theo vai trò</label>
        <Select id="user-role-filter" value={role ?? ''} options={roleOptions} onChange={setRoleFilter} className="admin-status-filter" />
        <span className="result-count">{query.data ? `${query.data.totalElements} người dùng` : 'Danh sách người dùng'}</span>
      </div>
      {query.isPending && <Loading label="Đang tải danh sách người dùng…" />}
      {query.isError && <ErrorMessage error={query.error} onRetry={() => { void query.refetch() }} retrying={query.isFetching} />}
      {query.data && <Table<UserResponse>
        rowKey="id"
        columns={columns}
        dataSource={query.data.content}
        locale={{ emptyText: <EmptyState description="Không tìm thấy người dùng theo vai trò đã chọn." /> }}
        pagination={{
          current: page + 1,
          pageSize: query.data.size,
          total: query.data.totalElements,
          showSizeChanger: false,
          onChange: value => setPage(value - 1),
          responsive: true,
        }}
        scroll={{ x: 820 }}
      />}
    </Card>
  </>
}
