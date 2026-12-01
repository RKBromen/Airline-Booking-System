import { test, expect } from '@playwright/test'

const airportId = '11111111-1111-4111-8111-111111111111'
const arrivalId = '22222222-2222-4222-8222-222222222222'
const aircraftId = '33333333-3333-4333-8333-333333333333'
const flightId = '44444444-4444-4444-8444-444444444444'
const scheduleId = '55555555-5555-4555-8555-555555555555'
const seatId = '66666666-6666-4666-8666-666666666666'
const airport = { id: airportId, code: 'SGN', name: 'Tân Sơn Nhất', city: 'Hồ Chí Minh', country: 'Việt Nam', status: 'ACTIVE' }
const arrival = { ...airport, id: arrivalId, code: 'HAN', name: 'Nội Bài', city: 'Hà Nội' }
const flight = { id: flightId, flightNumber: 'VN123', departureAirportId: airportId, departureAirportCode: 'SGN', arrivalAirportId: arrivalId, arrivalAirportCode: 'HAN', status: 'ACTIVE' }
const aircraft = { id: aircraftId, registrationNo: 'VN-A321', status: 'ACTIVE' }
const schedule = { id: scheduleId, flightId, aircraftId, flightNumber: 'VN123', aircraftRegistration: 'VN-A321', departureAirportCode: 'SGN', arrivalAirportCode: 'HAN', departureTime: '2026-12-15T08:00:00', arrivalTime: '2026-12-15T10:00:00', basePrice: 1500000, status: 'SCHEDULED' }

async function setup(page, role = 'ADMIN') {
  const state = { airport: { ...airport }, flight: { ...flight }, schedule: { ...schedule }, calls: [], fail: false,
    seats: [{ id: seatId, seatNumber: '1A', seatClass: 'BUSINESS', price: 1500000, status: 'AVAILABLE' },
      { id: '77777777-7777-4777-8777-777777777777', seatNumber: '2A', seatClass: 'ECONOMY', price: 1200000, status: 'BOOKED' }] }
  await page.route('**/api/v1/**', async route => {
    const req = route.request()
    const path = new URL(req.url()).pathname.replace('/api/v1/', '')
    const method = req.method()
    if (path === 'auth/refresh-token') return route.fulfill({ json: { accessToken: 'mock-token', tokenType: 'Bearer', expiresIn: 3600, userId: 'admin', email: 'admin@example.com', roles: [role] } })
    state.calls.push({ path, method, body: ['POST', 'PUT', 'PATCH'].includes(method) ? req.postDataJSON() : undefined })
    if (state.fail) return route.fulfill({ status: 500, json: { message: 'Không tải được dữ liệu thử nghiệm' } })
    let json = []
    if (path.startsWith('airports')) {
      if (method !== 'GET') Object.assign(state.airport, req.postDataJSON())
      json = path === 'airports' && method === 'GET' ? [state.airport, arrival] : state.airport
    } else if (path.startsWith('aircrafts')) {
      json = path.endsWith('/seats') ? state.seats : path === 'aircrafts' && method === 'GET' ? [aircraft] : aircraft
    } else if (path.startsWith('flight-schedules')) {
      if (path.endsWith('/price')) { state.seats[0].price = req.postDataJSON().price; json = state.seats[0] }
      else if (path.endsWith('/seats')) json = state.seats
      else {
        if (method !== 'GET') Object.assign(state.schedule, req.postDataJSON())
        json = path === 'flight-schedules' && method === 'GET' ? [state.schedule] : state.schedule
      }
    } else if (path.startsWith('flights')) {
      if (method !== 'GET') Object.assign(state.flight, req.postDataJSON())
      json = path === 'flights' && method === 'GET' ? [state.flight] : state.flight
    }
    return route.fulfill({ status: method === 'POST' ? 201 : 200, json })
  })
  return state
}

test('admin navigation, all requested routes and responsive layout', async ({ page }, testInfo) => {
  test.setTimeout(120000)
  await setup(page)
  const pages = [
    ['aircrafts', '', 'Danh sách máy bay'], ['aircrafts', `/${aircraftId}`, 'VN-A321'],
    ['aircrafts', `/${aircraftId}/seats`, 'Ghế vật lý'], ['aircrafts', '/new', 'Thêm máy bay'], ['aircrafts', `/${aircraftId}/edit`, 'Cập nhật máy bay'],
    ['airports', '', 'Danh sách sân bay'], ['airports', `/${airportId}`, 'SGN · Tân Sơn Nhất'], ['airports', '/new', 'Thêm sân bay'], ['airports', `/${airportId}/edit`, 'Cập nhật sân bay'],
    ['flights', '', 'Danh sách tuyến bay'], ['flights', `/${flightId}`, 'VN123 · SGN – HAN'], ['flights', '/new', 'Thêm tuyến bay'], ['flights', `/${flightId}/edit`, 'Cập nhật tuyến bay'],
    ['flight-schedules', '', 'Danh sách lịch bay'], ['flight-schedules', `/${scheduleId}`, 'Lịch bay VN123'], ['flight-schedules', '/new', 'Tạo lịch bay'],
    ['flight-schedules', `/${scheduleId}/edit`, 'Sửa lịch bay'], ['flight-schedules', `/${scheduleId}/seats`, 'Ghế và giá vé theo lịch bay'],
  ]
  await page.goto('/admin/aircrafts')
  for (const [resource, suffix, heading] of pages) {
    // Keep the authenticated app mounted while exercising the complete route tree.
    await page.evaluate(path => {
      window.history.pushState(null, '', path)
      window.dispatchEvent(new PopStateEvent('popstate'))
    }, `/admin/${resource}${suffix}`)
    await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Menu tài khoản quản trị' })).toBeVisible()
    await expect(page.locator(`.management-sidebar a[href="/admin/${resource}"]`)).toHaveClass(/active/)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  }
  await expect(page.getByLabel('Sơ đồ ghế')).toBeVisible()
  await page.screenshot({ path: testInfo.outputPath('admin-schedule-seats.png'), fullPage: true })
})

test('airport update uses PUT and preserves immutable code', async ({ page }) => {
  const state = await setup(page)
  await page.goto(`/admin/airports/${airportId}/edit`)
  await expect(page.getByLabel('Mã sân bay', { exact: true })).toBeDisabled()
  await page.getByLabel('Tên sân bay', { exact: true }).fill('Sân bay Tân Sơn Nhất')
  await page.getByRole('button', { name: 'Lưu thay đổi', exact: true }).click()
  await expect(page).toHaveURL(`/admin/airports/${airportId}`)
  expect(state.calls.find(call => call.method === 'PUT').body).toMatchObject({ code: 'SGN', name: 'Sân bay Tân Sơn Nhất' })
})

test('flight create validates distinct airports before submission', async ({ page }) => {
  const state = await setup(page)
  await page.goto('/admin/flights/new')
  await page.getByLabel('Số hiệu chuyến bay', { exact: true }).fill('VN456')
  const selectAirport = async (label, name) => {
    await page.getByLabel(label, { exact: true }).click()
    await page.locator('.ant-select-dropdown:visible').getByText(name, { exact: true }).click()
  }
  await selectAirport('Sân bay đi', 'SGN · Tân Sơn Nhất')
  await selectAirport('Sân bay đến', 'SGN · Tân Sơn Nhất')
  await page.getByRole('button', { name: 'Thêm tuyến bay', exact: true }).click()
  await expect(page.getByText('Sân bay đi và đến phải khác nhau.')).toBeVisible()
  expect(state.calls.filter(call => call.method === 'POST')).toHaveLength(0)
  await selectAirport('Sân bay đến', 'HAN · Nội Bài')
  await page.getByRole('button', { name: 'Thêm tuyến bay', exact: true }).click()
  await expect(page).toHaveURL(`/admin/flights/${flightId}`)
})

test('schedule details update and individual seat pricing call real contracts', async ({ page }) => {
  const state = await setup(page)
  await page.goto(`/admin/flight-schedules/${scheduleId}/edit`)
  await page.getByLabel('Giờ khởi hành', { exact: true }).fill('2026-12-16T08:00')
  await page.getByLabel('Giờ đến', { exact: true }).fill('2026-12-16T10:00')
  await page.getByRole('button', { name: 'Lưu thông tin lịch bay' }).click()
  await expect(page).toHaveURL(`/admin/flight-schedules/${scheduleId}`)
  expect(state.calls.find(call => call.method === 'PUT').body.departureTime).toBe('2026-12-16T08:00')
  await page.getByRole('link', { name: 'Ghế và giá vé', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Sửa giá', exact: true }).nth(1)).toBeDisabled()
  await page.getByRole('button', { name: 'Sửa giá', exact: true }).first().click()
  await page.getByLabel('Giá vé (VND)', { exact: true }).fill('1800000')
  await page.getByRole('button', { name: 'Lưu giá vé' }).click()
  await expect(page.getByRole('dialog')).not.toBeVisible()
  expect(state.calls.find(call => call.path.endsWith('/price')).body).toEqual({ price: 1800000 })
})

for (const role of ['CUSTOMER', 'STAFF']) test(`${role} cannot access admin operations`, async ({ page }) => {
  const state = await setup(page, role)
  await page.goto('/admin/flight-schedules/new')
  await expect(page).toHaveURL('/forbidden')
  expect(state.calls).toHaveLength(0)
})

test('invalid ids do not request resource data', async ({ page }) => {
  const state = await setup(page)
  await page.goto('/admin/airports/invalid-id')
  await expect(page.getByText('Không tìm thấy dữ liệu', { exact: true })).toBeVisible()
  expect(state.calls).toHaveLength(0)
})
