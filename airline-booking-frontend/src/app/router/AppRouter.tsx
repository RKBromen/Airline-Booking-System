import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router'
import { PublicLayout } from '../layouts/PublicLayout'
import { AirportListPage } from '../../features/airports/pages/AirportListPage'
import { AirportDetailPage } from '../../features/airports/pages/AirportDetailPage'
import { NotFoundPage } from '../../pages/NotFoundPage'
import { ROUTES } from './paths'
import { ManagementLayout } from '../layouts/ManagementLayout'
import { RoleGuard } from './guards/RoleGuard'
import { ForbiddenPage } from '../../pages/ForbiddenPage'
import { LoginPage } from '../../features/auth/pages/LoginPage'
import { AdminLoginPage } from '../../features/auth/pages/AdminLoginPage'
import { AircraftListPage } from '../../features/aircrafts/pages/AircraftListPage'
import { AircraftDetailPage } from '../../features/aircrafts/pages/AircraftDetailPage'
import { AircraftSeatsPage } from '../../features/aircrafts/pages/AircraftSeatsPage'
import { AircraftCreatePage } from '../../features/aircrafts/pages/AircraftCreatePage'
import { AircraftEditPage } from '../../features/aircrafts/pages/AircraftEditPage'
import { RegisterPage } from '../../features/auth/pages/RegisterPage'
import { OAuthCallbackPage } from '../../features/auth/pages/OAuthCallbackPage'
import { FlightSearchPage } from '../../features/flights/pages/FlightSearchPage'
import { FlightDetailPage } from '../../features/flights/pages/FlightDetailPage'
import { FlightSeatSelectionPage } from '../../features/flights/pages/FlightSeatSelectionPage'
import { FlightPassengerPage } from '../../features/flights/pages/FlightPassengerPage'
import { BookingDetailPage } from '../../features/bookings/pages/BookingDetailPage'
import { BookingCheckoutPage } from '../../features/bookings/pages/BookingCheckoutPage'
import { BookingPaymentsPage } from '../../features/bookings/pages/BookingPaymentsPage'
import { MyBookingsPage } from '../../features/bookings/pages/MyBookingsPage'
import { AdminBookingListPage } from '../../features/bookings/pages/AdminBookingListPage'
import { AdminBookingDetailPage } from '../../features/bookings/pages/AdminBookingDetailPage'
import { PaymentResultPage } from '../../features/payments/pages/PaymentResultPage'
import { AdminPaymentListPage } from '../../features/payments/pages/AdminPaymentListPage'
import { AdminPaymentDetailPage } from '../../features/payments/pages/AdminPaymentDetailPage'
import { CustomerLayout } from '../layouts/CustomerLayout'
import { SessionBoundary } from './guards/SessionBoundary'
import { ProtectedRoute } from './guards/ProtectedRoute'
import { ProfilePage } from '../../features/profile/pages/ProfilePage'
import { ProfileEditPage } from '../../features/profile/pages/ProfileEditPage'
import { ChangePasswordPage } from '../../features/profile/pages/ChangePasswordPage'
import { LinkedAccountsPage } from '../../features/profile/pages/LinkedAccountsPage'
import { AdminUsersPage } from '../../features/users/pages/AdminUsersPage'
import { AdminUserCreatePage } from '../../features/users/pages/AdminUserCreatePage'
import { AdminUserDetailPage } from '../../features/users/pages/AdminUserDetailPage'
import { AdminUserEditPage } from '../../features/users/pages/AdminUserEditPage'
import { RolesPage } from '../../features/users/pages/RolesPage'
import { AuthLayout } from '../layouts/AuthLayout'
import { AdminAirportListPage, AdminAirportDetailPage, AdminAirportFormPage } from '../../features/airports/pages/AdminAirportPages'
import { AdminFlightListPage, AdminFlightDetailPage, AdminFlightFormPage } from '../../features/flights/pages/AdminFlightPages'
import { AdminScheduleListPage, AdminScheduleDetailPage, AdminScheduleCreatePage, AdminScheduleEditPage, AdminScheduleSeatsPage } from '../../features/flight-schedules/pages/AdminSchedulePages'

function ProtectedAdminLayout() {
  return <SessionBoundary><ProtectedRoute loginPath={ROUTES.ADMIN_LOGIN}><RoleGuard roles={['ADMIN']}><ManagementLayout /></RoleGuard></ProtectedRoute></SessionBoundary>
}

function ProtectedCustomerLayout() {
  return <SessionBoundary><ProtectedRoute><RoleGuard roles={['CUSTOMER']}><Outlet /></RoleGuard></ProtectedRoute></SessionBoundary>
}

function ProtectedManagementLayout() {
  return (
    <SessionBoundary>
      <ProtectedRoute>
        <RoleGuard roles={['STAFF', 'ADMIN']}>
          <ManagementLayout />
        </RoleGuard>
      </ProtectedRoute>
    </SessionBoundary>
  )
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path={ROUTES.HOME} element={<FlightSearchPage />} />
          <Route path={ROUTES.FLIGHTS} element={<FlightSearchPage />} />
          <Route path={ROUTES.FLIGHT_DETAIL} element={<FlightDetailPage />} />
          <Route path={ROUTES.FLIGHT_SEATS} element={<FlightSeatSelectionPage />} />
          <Route path={ROUTES.AIRPORTS} element={<AirportListPage />} />
          <Route path={ROUTES.AIRPORT_DETAIL} element={<AirportDetailPage />} />
          <Route element={<AuthLayout />}>
            <Route path={ROUTES.LOGIN} element={<LoginPage />} />
            <Route path={ROUTES.ADMIN_LOGIN} element={<AdminLoginPage />} />
            <Route path={ROUTES.REGISTER} element={<RegisterPage />} />
            <Route path={ROUTES.OAUTH_CALLBACK} element={<OAuthCallbackPage />} />
          </Route>
          <Route path={ROUTES.FORBIDDEN} element={<ForbiddenPage />} />
          <Route path="/403" element={<Navigate to={ROUTES.FORBIDDEN} replace />} />
          <Route element={<ProtectedCustomerLayout />}>
            {/* Booking */}
            <Route path={ROUTES.FLIGHT_PASSENGERS} element={<FlightPassengerPage />} />
            <Route path={ROUTES.BOOKING_DETAIL} element={<BookingDetailPage />} />
            <Route path={ROUTES.BOOKING_CHECKOUT} element={<BookingCheckoutPage />} />
            <Route path={ROUTES.BOOKING_PAYMENTS} element={<BookingPaymentsPage />} />
            <Route path={ROUTES.MY_BOOKINGS} element={<MyBookingsPage />} />
            <Route
              path={ROUTES.PAYMENT_RESULT}
              element={<PaymentResultPage />}
            />
          </Route>
          <Route element={<CustomerLayout />}>
            <Route path={ROUTES.PROFILE} element={<ProfilePage />} />
            <Route path={ROUTES.PROFILE_EDIT} element={<ProfileEditPage />} />
            <Route path={ROUTES.PROFILE_PASSWORD} element={<ChangePasswordPage />} />
            <Route path={ROUTES.PROFILE_LINKED_ACCOUNTS} element={<LinkedAccountsPage />} />
          </Route>

          <Route element={<ProtectedAdminLayout />}>
            <Route path="/admin" element={<Navigate to={ROUTES.ADMIN_AIRCRAFTS} replace />} />
            <Route path={ROUTES.ADMIN_AIRCRAFTS} element={<AircraftListPage />} />
            <Route path={ROUTES.ADMIN_AIRCRAFT_DETAIL} element={<AircraftDetailPage />} />
            <Route path={ROUTES.ADMIN_AIRCRAFT_NEW} element={<AircraftCreatePage />} />
            <Route path={ROUTES.ADMIN_AIRCRAFT_EDIT} element={<AircraftEditPage />} />
            <Route path={ROUTES.ADMIN_AIRCRAFT_SEATS} element={<AircraftSeatsPage />} />
            <Route path={ROUTES.ADMIN_AIRPORTS} element={<AdminAirportListPage />} />
            <Route path={ROUTES.ADMIN_AIRPORT_DETAIL} element={<AdminAirportDetailPage />} />
            <Route path={ROUTES.ADMIN_AIRPORT_NEW} element={<AdminAirportFormPage />} />
            <Route path={ROUTES.ADMIN_AIRPORT_EDIT} element={<AdminAirportFormPage />} />
            <Route path={ROUTES.ADMIN_FLIGHTS} element={<AdminFlightListPage />} />
            <Route path={ROUTES.ADMIN_FLIGHT_DETAIL} element={<AdminFlightDetailPage />} />
            <Route path={ROUTES.ADMIN_FLIGHT_NEW} element={<AdminFlightFormPage />} />
            <Route path={ROUTES.ADMIN_FLIGHT_EDIT} element={<AdminFlightFormPage />} />
            <Route path={ROUTES.ADMIN_SCHEDULES} element={<AdminScheduleListPage />} />
            <Route path={ROUTES.ADMIN_SCHEDULE_DETAIL} element={<AdminScheduleDetailPage />} />
            <Route path={ROUTES.ADMIN_SCHEDULE_NEW} element={<AdminScheduleCreatePage />} />
            <Route path={ROUTES.ADMIN_SCHEDULE_EDIT} element={<AdminScheduleEditPage />} />
            <Route path={ROUTES.ADMIN_SCHEDULE_SEATS} element={<AdminScheduleSeatsPage />} />
          </Route>
          <Route element={<ProtectedManagementLayout />}>
            <Route path={ROUTES.AIRCRAFTS} element={<AircraftListPage />} />
            <Route path={ROUTES.AIRCRAFT_DETAIL} element={<AircraftDetailPage />} />
            <Route path={ROUTES.AIRCRAFT_SEATS} element={<AircraftSeatsPage />} />

            <Route
              path={ROUTES.AIRCRAFT_NEW}
              element={
                <RoleGuard roles={['ADMIN']}>
                  <AircraftCreatePage />
                </RoleGuard>
              }
            />

            <Route
              path={ROUTES.AIRCRAFT_EDIT}
              element={
                <RoleGuard roles={['ADMIN']}>
                  <AircraftEditPage />
                </RoleGuard>
              }
            />

            <Route
              path={ROUTES.ADMIN_USERS}
              element={
                <RoleGuard roles={['ADMIN']}>
                  <AdminUsersPage />
                </RoleGuard>
              }
            />

            <Route
              path={ROUTES.ADMIN_USER_NEW}
              element={
                <RoleGuard roles={['ADMIN']}>
                  <AdminUserCreatePage />
                </RoleGuard>
              }
            />

            <Route
              path={ROUTES.ADMIN_USER_EDIT}
              element={
                <RoleGuard roles={['ADMIN']}>
                  <AdminUserEditPage />
                </RoleGuard>
              }
            />

            <Route
              path={ROUTES.ADMIN_USER_DETAIL}
              element={
                <RoleGuard roles={['ADMIN']}>
                  <AdminUserDetailPage />
                </RoleGuard>
              }
            />

            <Route
              path={ROUTES.ADMIN_ROLES}
              element={
                <RoleGuard roles={['ADMIN']}>
                  <RolesPage />
                </RoleGuard>
              }
            />

            <Route
              path={ROUTES.ADMIN_PAYMENTS}
              element={<AdminPaymentListPage />}
            />

            <Route
              path={ROUTES.ADMIN_PAYMENT_DETAIL}
              element={<AdminPaymentDetailPage />}
            />

            <Route
              path={ROUTES.ADMIN_BOOKINGS}
              element={<AdminBookingListPage />}
            />

            <Route
              path={ROUTES.ADMIN_BOOKING_DETAIL}
              element={<AdminBookingDetailPage />}
            />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
