import { App, Avatar, Button, Dropdown, Tag } from 'antd'
import { Link, useLocation, useNavigate } from 'react-router'
import { ROUTES } from '../../app/router/paths'
import { useAuth } from '../../features/auth/hooks/useAuth'
import { useLogout } from '../../features/auth/hooks/useLogout'

export function AdminHeader() {
  const auth = useAuth()
  const logout = useLogout()
  const navigate = useNavigate()
  const location = useLocation()
  const { message } = App.useApp()
  const sections: [string, string][] = [['aircrafts', 'Máy bay'], ['airports', 'Sân bay'], ['flight-schedules', 'Lịch bay'], ['flights', 'Tuyến bay'], ['users', 'Người dùng'], ['roles', 'Vai trò'], ['bookings', 'Booking'], ['payments', 'Thanh toán']]
  const section = sections.find(([path]) => location.pathname.split('/').includes(path))?.[1] ?? 'Tổng quan'
  return <header className="admin-header"><div className="admin-header-inner">
    <Link className="brand" to={ROUTES.ADMIN_AIRCRAFTS} aria-label="Airline Booking — Quản trị"><span className="brand-mark" aria-hidden="true">✈</span><span>Airline<span className="brand-light">Booking</span></span></Link>
    <div className="admin-header-section"><Tag color="cyan">ADMIN</Tag><span>{section}</span></div>
    <div className="admin-header-actions"><Link className="admin-public-link" to={ROUTES.HOME}>Xem website</Link>
      <Dropdown trigger={['click']} placement="bottomRight" menu={{ items: [
        { key: 'identity', label: auth.user?.email ?? 'Quản trị viên', disabled: true },
        { key: 'profile', label: <Link to={ROUTES.PROFILE}>Tài khoản của tôi</Link> },
        { key: 'logout', label: 'Đăng xuất', danger: true, disabled: logout.isPending },
      ], onClick: ({ key }) => { if (key === 'logout') logout.mutate(undefined, {
        onError: () => { void message.error('Đã thoát trên trình duyệt nhưng chưa thu hồi được phiên trên máy chủ.') },
        onSettled: () => navigate(ROUTES.ADMIN_LOGIN, { replace: true }),
      }) } }}><Button className="admin-account-button" aria-label="Menu tài khoản quản trị"><Avatar size="small">{auth.user?.email?.[0]?.toUpperCase() ?? 'A'}</Avatar><span>Quản trị viên</span></Button></Dropdown>
    </div>
  </div></header>
}
