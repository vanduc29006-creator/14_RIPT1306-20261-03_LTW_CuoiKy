# Hệ thống quản lý nhà trọ An Bình

**Học phần:** RIPT1306 - Lập trình Web  
**Nhóm:** 14  
**Thành viên:** Nguyễn Văn Đức - B25DCCC300  
**Đề tài:** Website giới thiệu phòng trọ và quản lý vận hành nhà trọ

Ứng dụng gồm giao diện React/Vite, API Express và cơ sở dữ liệu MongoDB. Các màn hình được viết bằng tiếng Việt; dữ liệu tiền tệ hiển thị theo VND.

## Chức năng

- Khách xem danh sách phòng trống, lọc theo giá/diện tích/trạng thái, tìm kiếm và xem chi tiết; có thể gửi thông tin để chủ trọ liên hệ.
- Người thuê đăng ký tài khoản, xem thông tin phòng và hợp đồng, theo dõi hóa đơn, gửi yêu cầu sửa chữa kèm ảnh.
- Chủ trọ xem bảng tổng quan doanh thu/công nợ, quản lý phòng, hợp đồng, hóa đơn theo tháng, yêu cầu sửa chữa và lời nhắn hỏi thuê.
- Phân quyền theo vai trò, xác thực bằng JWT, mật khẩu băm với bcrypt.
- Tự khởi tạo dữ liệu minh họa bằng lệnh seed. Seed cập nhật theo khóa để có thể chạy lại.

Bản xem trước giao diện tương tác nằm tại `http://127.0.0.1:5175/canvas-preview` và giữ nguyên mã React người dùng cung cấp; trang dùng state cục bộ minh họa, không ghi vào MongoDB. Website full-stack có API thật chạy tại trang chủ `/` và các màn hình theo vai trò sau đăng nhập.

## Yêu cầu

- Node.js 20.19 trở lên (hoặc Node.js 22.12 trở lên) và npm.
- MongoDB Community Server đang chạy trên `mongodb://127.0.0.1:27017`.

## Cài đặt trên Windows

Mở PowerShell tại thư mục dự án:

```powershell
Set-ExecutionPolicy -Scope Process Bypass
.\scripts\setup.ps1
```

Sau đó mở **hai cửa sổ PowerShell** tại thư mục dự án.

**Cửa sổ 1 - API:**

```powershell
cd server
npm run seed
npm run dev
```

**Cửa sổ 2 - giao diện:**

```powershell
cd client
npm run dev
```

Mở địa chỉ Vite in ra trong cửa sổ giao diện, mặc định `http://127.0.0.1:5175`. API chạy tại `http://localhost:5002`; kiểm tra trạng thái qua `/api/health`.

Nếu muốn thay đổi kết nối, sao chép `server/.env.example` thành `server/.env`. Tương tự, có thể sao chép `client/.env.example` thành `client/.env`. Không đưa các tệp `.env` thật lên kho mã.

## Tài khoản minh họa

Các tài khoản đăng nhập được seed có mật khẩu chung `Demo@12345`:

| Vai trò | Email |
| --- | --- |
| Chủ trọ | `chutro@demo.local` |
| Người thuê phòng 101 | `nguoithue1@demo.local` |
| Người thuê phòng 102 | `nguoithue2@demo.local` |

Khách tìm phòng không cần đăng nhập: mở trang chủ, lọc/xem phòng và gửi lời nhắn hỏi thuê. Người thuê đăng ký mới có vai trò `tenant`. Tài khoản chủ trọ mẫu chỉ dùng cho trình diễn cục bộ.

## Cấu trúc thư mục

```text
client/       React, React Router, giao diện responsive
server/       Express API, middleware, Mongoose models, seed data
docs/         Báo cáo, mô hình dữ liệu và kịch bản demo
scripts/      Hỗ trợ cài đặt môi trường Windows
```

## API chính

| Nhóm | Đường dẫn |
| --- | --- |
| Đăng ký, đăng nhập, tài khoản hiện tại | `/api/auth/register`, `/api/auth/login`, `/api/auth/me` |
| Tòa nhà và phòng | `/api/buildings`, `/api/rooms`, `/api/rooms/:id` |
| Hợp đồng | `/api/contracts`, `/api/contracts/:id/terminate` |
| Hóa đơn, doanh thu, công nợ | `/api/invoices`, `/api/invoices/bulk`, `/api/invoices/:id/paid`, `/api/stats/revenue`, `/api/stats/debts` |
| Sửa chữa và khách hỏi thuê | `/api/repairs`, `/api/leads` |

## Báo cáo và trình diễn

- Báo cáo PDF và bản DOCX chỉnh sửa được nằm trong `docs/`.
- Kịch bản quay demo nằm trong `docs/DEMO_SCRIPT.md`; lời dẫn thuyết trình nằm trong `docs/NOI_DUNG_THUYET_TRINH.md`; checklist nộp bài nằm trong `docs/CHECKLIST_NOP_BAI.md`.
- Tạo ZIP trên Windows bằng script PowerShell `package_project.ps1` trong thư mục `scripts`; tệp ZIP được đặt cạnh thư mục dự án và bỏ qua `.env`, thư viện cài đặt, bản dựng và dữ liệu upload.
- Mã nguồn được lưu trữ công khai tại [GitHub](https://github.com/vanduc29006-creator/14_RIPT1306-20261-03_LTW_CuoiKy). Các bước chạy trên đây dùng dữ liệu cục bộ; website chưa được cấu hình dịch vụ hosting/miền, và bài nộp chưa được tải lên Drive/S-Link.

## Ghi chú bảo mật và giới hạn

Đây là bản đồ án chạy cục bộ. Trước khi triển khai internet cần thay `JWT_SECRET`, cấu hình HTTPS/CORS/giới hạn tốc độ, sao lưu MongoDB, thiết lập lưu ảnh bền vững và rà soát quyền truy cập theo từng tài nguyên. Không dùng dữ liệu mẫu cho người dùng thật.


