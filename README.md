# Hệ thống quản lý nhà trọ An Bình

**Học phần:** RIPT1306 - Lập trình Web  
**Nhóm:** 14  
**Thành viên:** Nguyễn Văn Đức - B25DCCC300  
**Đề tài:** Website giới thiệu phòng trọ và quản lý vận hành nhà trọ

Ứng dụng gồm giao diện React/Vite + Tailwind CSS, API Express và cơ sở dữ liệu MongoDB. Giao diện sử dụng thiết kế Nhà Trọ An Bình ở cổng 5174; các thao tác chính đọc/ghi qua API và lưu vào MongoDB.

## Chức năng

- Khách chỉ xem phòng còn trống; tìm theo mã, dãy hoặc mô tả, lọc theo khoảng giá và diện tích, rồi để lại thông tin liên hệ.
- Người thuê xem các hợp đồng đang có hiệu lực, chuyển giữa nhiều phòng, xem đủ khoản trong hóa đơn, in/lưu biên lai PDF và gửi yêu cầu sửa chữa kèm ảnh.
- Chủ trọ quản lý nhiều dãy trọ, thêm/sửa phòng, tạo/kết thúc hợp đồng; hệ thống tự đồng bộ trạng thái phòng theo hợp đồng.
- Chủ trọ nhập chỉ số điện nước cho tất cả phòng đang thuê trên một bảng, nhận lỗi theo từng dòng, phát hành hóa đơn và ghi nhận thanh toán.
- Dashboard dùng MongoDB Aggregation để tổng hợp doanh thu theo tháng và liệt kê từng hóa đơn còn nợ.
- Phân quyền theo vai trò, xác thực bằng JWT, mật khẩu băm với bcrypt.
- Tự khởi tạo dữ liệu minh họa bằng lệnh seed. Seed cập nhật theo khóa để có thể chạy lại.

Ba nút vai trò trên thanh đầu trang dùng phiên khách hoặc đăng nhập tài khoản demo để trình diễn. Không còn Canvas preview hay frontend cũ trong `client/src`.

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

Mở `http://127.0.0.1:5174`. API chạy tại `http://localhost:5002`; kiểm tra trạng thái qua `http://localhost:5002/api/health`.

Nếu muốn thay đổi kết nối, sao chép `server/.env.example` thành `server/.env`. Tương tự, có thể sao chép `client/.env.example` thành `client/.env`. Không đưa các tệp `.env` thật lên kho mã.

## Tài khoản minh họa

Các tài khoản đăng nhập được seed có mật khẩu chung `Demo@12345`. Nút **Chủ trọ** và **Người thuê** trên giao diện đăng nhập các tài khoản tương ứng để demo:

| Vai trò | Email |
| --- | --- |
| Chủ trọ | `chutro@demo.local` |
| Người thuê phòng 101 | `nguoithue1@demo.local` |
| Người thuê phòng 102 | `nguoithue2@demo.local` |

Khách tìm phòng không cần đăng nhập. Form đăng ký vẫn có trong API (`POST /api/auth/register`); giao diện thay thế hiện tập trung vào ba luồng demo và không hiển thị trang đăng ký riêng. Tài khoản mẫu chỉ dùng để trình diễn.

## Cấu trúc thư mục

```text
client/       React, Tailwind CSS, Lucide React và giao diện responsive 5174
server/       Express API, middleware, Mongoose models, seed data
docs/         Báo cáo, mô hình dữ liệu và kịch bản demo
scripts/      Hỗ trợ cài đặt môi trường Windows
```

## API chính

| Nhóm | Đường dẫn |
| --- | --- |
| Đăng ký, đăng nhập, tài khoản hiện tại | `/api/auth/register`, `/api/auth/login`, `/api/auth/me` |
| Tòa nhà và phòng | `/api/buildings`, `/api/buildings/:id`, `/api/rooms`, `/api/rooms/:id` |
| Hợp đồng | `/api/contracts`, `/api/contracts/:id/terminate` |
| Hóa đơn, doanh thu, công nợ | `/api/invoices`, `/api/invoices/bulk`, `/api/invoices/:id/paid`, `/api/stats/revenue`, `/api/stats/debts` |
| Sửa chữa và khách hỏi thuê | `/api/repairs`, `/api/leads` |

## Báo cáo và trình diễn

- Báo cáo PDF và bản DOCX chỉnh sửa được nằm trong `docs/`.
- Kịch bản quay demo 5–10 phút nằm trong `docs/DEMO_SCRIPT.md`; lời dẫn thuyết trình nằm trong `docs/NOI_DUNG_THUYET_TRINH.md`; checklist nộp bài nằm trong `docs/CHECKLIST_NOP_BAI.md`.
- Tạo ZIP trên Windows bằng script PowerShell `package_project.ps1` trong thư mục `scripts`; tệp ZIP được đặt cạnh thư mục dự án và bỏ qua `.env`, thư viện cài đặt, bản dựng và dữ liệu upload.
- Mã nguồn được lưu trữ công khai tại [GitHub](https://github.com/vanduc29006-creator/14_RIPT1306-20261-03_LTW_CuoiKy). Các bước chạy trên đây dùng dữ liệu cục bộ; website chưa được cấu hình dịch vụ hosting/miền, và bài nộp chưa được tải lên Drive/S-Link.

## Ghi chú bảo mật và giới hạn

Đây là bản đồ án chạy cục bộ. Trước khi triển khai internet cần thay `JWT_SECRET`, cấu hình HTTPS/CORS/giới hạn tốc độ, sao lưu MongoDB, thiết lập lưu ảnh bền vững và rà soát quyền truy cập theo từng tài nguyên. Không dùng dữ liệu mẫu cho người dùng thật.


