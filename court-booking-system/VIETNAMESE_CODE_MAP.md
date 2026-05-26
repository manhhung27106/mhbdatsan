# Bản Chú Thích Luồng Code Tiếng Việt

Tài liệu này map nhanh các nút, trang, và API của hệ thống đặt sân để bạn đọc code theo đúng luồng frontend và backend.

## 1. Tổng Quan Kiến Trúc

- `client/`: giao diện cho người dùng đặt sân.
- `admin/`: giao diện cho quản trị viên.
- `server/`: backend Express + MySQL, cung cấp API chung cho cả hai giao diện.

Cả hai frontend đều dùng cùng `baseURL` là `http://localhost:3000/api`.

## 2. Frontend Khách Hàng

### Trang và chức năng

- `/` -> Trang chủ ở [client/src/pages/Home.jsx](client/src/pages/Home.jsx)
  - Hiển thị phần giới thiệu, tin tức, và nút `Bắt đầu ngay` / `Xem tin thể thao`.
  - Các nút này hiện là nút giao diện, chưa gắn điều hướng trực tiếp.

- `/courts` -> Trang sân ở [client/src/pages/Courts.jsx](client/src/pages/Courts.jsx)
  - Gọi `GET /api/courts` để lấy danh sách sân.
  - Nút `Đặt Sân` trong [client/src/components/CourtCard.jsx](client/src/components/CourtCard.jsx) lưu sân đã chọn vào `localStorage` và chuyển sang `/checkout`.
  - `FilterBar` lọc theo tên sân và trạng thái.
  - `Pagination` đổi trang danh sách sân.

- `/find-court` -> Trang tìm sân ở [client/src/pages/FindCourt.jsx](client/src/pages/FindCourt.jsx)
  - Cũng gọi `GET /api/courts`.
  - Dùng cùng `CourtCard`, nên nút `Đặt Sân` vẫn dẫn sang `/checkout`.

- `/checkout` -> Trang thanh toán ở [client/src/pages/Checkout.jsx](client/src/pages/Checkout.jsx)
  - Lấy sân đã chọn từ `localStorage.selectedCourt`.
  - Nút `Xác nhận và Thanh toán` gọi `POST /api/bookings`.
  - Sau khi đặt thành công, chuyển sang `/history`.

- `/history` -> Lịch sử đặt sân ở [client/src/pages/BookingHistory.jsx](client/src/pages/BookingHistory.jsx)
  - Gọi `GET /api/bookings`.
  - Nút mũi tên trái/phải đổi trang.
  - Nút `Xem chi tiết` và `Hủy sân` hiện là giao diện minh họa, chưa nối API riêng.

### Thanh điều hướng

- [client/src/layouts/MainLayout.jsx](client/src/layouts/MainLayout.jsx)
  - `Sân chơi` -> `/`
  - `Đặt chỗ` -> `/find-court`
  - `Lịch đặt` -> `/history`
  - `Hỗ trợ` -> hiện đang trỏ về `/`.

- [client/src/components/Navbar.jsx](client/src/components/Navbar.jsx)
  - `Sân` -> `/courts`
  - `Đặt chỗ` -> `/find-court`
  - `Hỗ trợ` -> `/history`
  - Ba nút icon bên phải hiện chỉ là giao diện, chưa gắn action.

## 3. Frontend Admin

### Trang và chức năng

- `/` -> Dashboard ở [admin/src/pages/Dashboard.jsx](admin/src/pages/Dashboard.jsx)
  - Gọi `GET /api/admin/stats`.
  - Hiển thị tổng số sân, booking, booking hôm nay, biểu đồ, và booking gần đây.

- `/courts` -> Quản lý sân ở [admin/src/pages/Courts.jsx](admin/src/pages/Courts.jsx)
  - Gọi `GET /api/courts` để tải danh sách sân.
  - Nút `Thêm sân` gọi `POST /api/courts`.
  - Nút `Xóa` gọi `DELETE /api/courts/:id`.
  - Upload ảnh gọi `POST /api/upload` qua file `uploadRoutes`.

- `/schedule` -> Lịch trình ở [admin/src/pages/CourtScheduleCalendar.jsx](admin/src/pages/CourtScheduleCalendar.jsx)
  - Gọi `GET /api/bookings` và `GET /api/courts`.
  - Nút `‹` và `›` đổi ngày.
  - Nút `Hôm nay` quay về ngày hiện tại.
  - Nút `+ Đặt sân mới` mở modal tạo booking mới và gọi `POST /api/bookings`.
  - Click vào một khung giờ sân sẽ mở modal tạo booking theo slot đó.
  - Nút `Xác nhận` trong modal gọi `PUT /api/bookings/:id` để xác nhận booking và đánh dấu `paid = true`.

- `/pricing` -> Bảng giá ở [admin/src/pages/Pricing.jsx](admin/src/pages/Pricing.jsx)
  - Hiện đang lưu trong state nội bộ.
  - Nút `Chỉnh sửa` mở form inline.
  - Nút `Lưu` chỉ cập nhật giao diện, chưa gọi backend.

- `/revenue` -> Doanh thu ở [admin/src/pages/Revenue.jsx](admin/src/pages/Revenue.jsx)
  - Hiển thị biểu đồ và dữ liệu mẫu tĩnh.

- `/settings` -> Cài đặt ở [admin/src/pages/Settings.jsx](admin/src/pages/Settings.jsx)
  - Hiện đang lưu trong state nội bộ.
  - Nút `Lưu cài đặt` chỉ hiển thị toast, chưa gọi API.

### Thanh điều hướng

- [admin/src/layouts/AdminLayout.jsx](admin/src/layouts/AdminLayout.jsx)
  - `Bảng điều khiển` -> `/`
  - `Quản lý sân` -> `/courts`
  - `Lịch trình` -> `/schedule`
  - `Bảng giá` -> `/pricing`
  - `Doanh thu` -> `/revenue`
  - `Cài đặt` -> `/settings`

## 4. Backend API

### Server entry

- [server/server.js](server/server.js)
  - Gắn route `courts`, `bookings`, `admin`, và `upload`.
  - Phục vụ file tĩnh ở `/uploads`.

### Courts

- [server/routes/courtRoutes.js](server/routes/courtRoutes.js)
  - `GET /api/courts`: lấy danh sách sân.
  - `POST /api/courts`: tạo sân mới.
  - `PUT /api/courts/:id`: sửa sân.
  - `DELETE /api/courts/:id`: xóa sân.

### Bookings

- [server/routes/bookingRoutes.js](server/routes/bookingRoutes.js)
  - `POST /api/bookings`: tạo booking mới.
  - `GET /api/bookings`: lấy danh sách booking kèm tên sân.
  - `PUT /api/bookings/:id`: cập nhật trạng thái, thanh toán, hoặc thời gian.

### Admin stats

- [server/routes/adminRoutes.js](server/routes/adminRoutes.js)
  - `GET /api/admin/stats`: trả về thống kê cho dashboard.

### Upload ảnh

- [server/routes/uploadRoutes.js](server/routes/uploadRoutes.js)
  - `POST /api/upload`: tải ảnh sân lên thư mục `uploads` và trả về URL.

## 5. Ghi Nhớ Khi Đọc Code

- Frontend client và admin dùng chung backend nên các API đều bắt đầu bằng `/api`.
- Các nút có `onClick` thường chia thành 2 loại: chuyển trang và gọi API.
- Các trang `Pricing`, `Revenue`, `Settings` hiện chủ yếu là mock UI, chưa nối hoàn toàn xuống backend.
- Luồng đặt sân chính là: chọn sân ở `/courts` hoặc `/find-court` -> lưu vào `localStorage` -> đi `/checkout` -> tạo booking -> xem ở `/history`.