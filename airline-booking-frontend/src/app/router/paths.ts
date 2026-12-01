export const ROUTES = {
  HOME: '/', AIRPORTS: '/airports', AIRPORT_DETAIL: '/airports/:id',
  FLIGHTS: '/flights', FLIGHT_DETAIL: '/flights/:scheduleId', FLIGHT_SEATS: '/flights/:scheduleId/seats', FLIGHT_PASSENGERS: '/flights/:scheduleId/passengers',
  LOGIN: '/login', REGISTER: '/register', OAUTH_CALLBACK: '/auth/callback', FORBIDDEN: '/forbidden',
  ADMIN_LOGIN: '/admin/login',
  ADMIN_AIRCRAFTS: '/admin/aircrafts', ADMIN_AIRCRAFT_NEW: '/admin/aircrafts/new',
  ADMIN_AIRCRAFT_DETAIL: '/admin/aircrafts/:id', ADMIN_AIRCRAFT_EDIT: '/admin/aircrafts/:id/edit', ADMIN_AIRCRAFT_SEATS: '/admin/aircrafts/:id/seats',
  ADMIN_AIRPORTS: '/admin/airports', ADMIN_AIRPORT_NEW: '/admin/airports/new', ADMIN_AIRPORT_DETAIL: '/admin/airports/:id', ADMIN_AIRPORT_EDIT: '/admin/airports/:id/edit',
  ADMIN_FLIGHTS: '/admin/flights', ADMIN_FLIGHT_NEW: '/admin/flights/new', ADMIN_FLIGHT_DETAIL: '/admin/flights/:id', ADMIN_FLIGHT_EDIT: '/admin/flights/:id/edit',
  ADMIN_SCHEDULES: '/admin/flight-schedules', ADMIN_SCHEDULE_NEW: '/admin/flight-schedules/new', ADMIN_SCHEDULE_DETAIL: '/admin/flight-schedules/:id',
  ADMIN_SCHEDULE_EDIT: '/admin/flight-schedules/:id/edit', ADMIN_SCHEDULE_SEATS: '/admin/flight-schedules/:id/seats',
  PROFILE: '/profile', PROFILE_EDIT: '/profile/edit', PROFILE_PASSWORD: '/profile/password',
  PROFILE_LINKED_ACCOUNTS: '/profile/linked-accounts',
  ADMIN_USERS: '/admin/users', ADMIN_USER_NEW: '/admin/users/new',
  ADMIN_USER_DETAIL: '/admin/users/:id', ADMIN_USER_EDIT: '/admin/users/:id/edit', ADMIN_ROLES: '/admin/roles',
  AIRCRAFTS: '/management/aircrafts', AIRCRAFT_NEW: '/management/aircrafts/new',
  AIRCRAFT_DETAIL: '/management/aircrafts/:id', AIRCRAFT_EDIT: '/management/aircrafts/:id/edit',
  AIRCRAFT_SEATS: '/management/aircrafts/:id/seats',
  // Customer Booking
  BOOKING_DETAIL: '/bookings/:bookingId',
  BOOKING_CHECKOUT: '/bookings/:bookingId/checkout',
  BOOKING_PAYMENTS: '/bookings/:bookingId/payments',
  MY_BOOKINGS: '/my-bookings',
  // Admin Booking
  ADMIN_BOOKINGS: '/management/bookings',
  ADMIN_BOOKING_DETAIL: '/management/bookings/:id',
  // Payment
  PAYMENT_RESULT: '/payment/result',
  // Payment Management
  ADMIN_PAYMENTS: '/management/payments',
  ADMIN_PAYMENT_DETAIL: '/management/payments/:id',
} as const
export const routeTo = {
  airportDetail: (id: string) => `/airports/${encodeURIComponent(id)}`,
  flightDetail: (id: string) => `/flights/${encodeURIComponent(id)}`,
  flightSeats: (id: string) => `/flights/${encodeURIComponent(id)}/seats`,
  flightPassengers: (id: string) => `/flights/${encodeURIComponent(id)}/passengers`,
  aircraftDetail: (id: string) => `/management/aircrafts/${encodeURIComponent(id)}`,
  aircraftEdit: (id: string) => `/management/aircrafts/${encodeURIComponent(id)}/edit`,
  aircraftSeats: (id: string) => `/management/aircrafts/${encodeURIComponent(id)}/seats`,
  adminUser: (id: string) => `/admin/users/${encodeURIComponent(id)}`,
  adminUserEdit: (id: string) => `/admin/users/${encodeURIComponent(id)}/edit`,
  // Customer Booking
  bookingDetail: (bookingId: string) =>
    `/bookings/${encodeURIComponent(bookingId)}`,
  bookingCheckout: (bookingId: string) =>
    `/bookings/${encodeURIComponent(bookingId)}/checkout`,
  bookingPayments: (bookingId: string) =>
    `/bookings/${encodeURIComponent(bookingId)}/payments`,
  adminBookingDetail: (id: string) =>
    `/management/bookings/${encodeURIComponent(id)}`,
  paymentResult: (bookingId: string) =>
    `/payment/result?bookingId=${encodeURIComponent(bookingId)}`,
  adminPaymentDetail: (id: string) =>
    `/management/payments/${encodeURIComponent(id)}`,
}
