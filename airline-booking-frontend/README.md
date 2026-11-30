# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `oxlint-tsgolint` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.
# Quản trị khai thác

Đăng nhập tại `/admin/login` bằng tài khoản có vai trò ADMIN. Sidebar dẫn tới
máy bay, sân bay, tuyến bay và lịch bay; các trang chi tiết có liên kết chỉnh sửa
và xem ghế. Header quản trị có menu tài khoản, đăng xuất và liên kết về website.

- `/admin/aircrafts`: danh sách, thêm, chi tiết, cập nhật và sơ đồ ghế vật lý.
- `/admin/airports`: danh sách, tìm kiếm, lọc trạng thái, thêm, sửa và đổi trạng thái.
- `/admin/flights`: danh sách, tìm kiếm, thêm, sửa và đổi trạng thái tuyến bay.
- `/admin/flight-schedules`: lọc theo tuyến/máy bay/trạng thái, tạo, sửa, đổi trạng thái và xem ghế/giá vé.

API bổ sung: `PUT /api/v1/flight-schedules/{id}` và
`PATCH /api/v1/flight-schedules/{id}/seats/{seatId}/price`, đều yêu cầu ADMIN và CSRF.
Chỉ sửa thông tin lịch còn SCHEDULED và chưa có booking (kể cả booking đã hủy/hết hạn).
Đổi máy bay tạo lại ghế theo cấu hình mới; giữ máy bay sẽ giữ nguyên giá từng ghế.
Giá ghế chỉ sửa khi ghế AVAILABLE và lịch còn SCHEDULED.

Kiểm tra giao diện: `npx playwright test tests/e2e/admin-operations.spec.mjs`.
