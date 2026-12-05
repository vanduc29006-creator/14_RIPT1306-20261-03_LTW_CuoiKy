# Nhà Trọ An Bình — Đồ án RIPT1306

**Nhóm:** 14  
**Thành viên:** Nguyễn Văn Đức — B25DCCC300
**Đề tài:** Website tìm phòng và quản lý nhà trọ

## Tình trạng bản nộp

Thư mục `client/` là giao diện React/Vite độc lập đang dùng để demo. Dữ liệu nghiệp vụ của giao diện được lưu trong `localStorage` trên trình duyệt; tài khoản mẫu và dữ liệu khởi tạo nằm trong mã nguồn giao diện. Thư mục `server/` chứa REST API Express/MongoDB và seed riêng. **Giao diện hiện tại chưa gọi API trong `server/`; hai phần chưa được tích hợp thành một ứng dụng full-stack.**

Không có dịch vụ triển khai công khai cho bản này. Có thể chạy client độc lập theo hướng dẫn dưới đây. API chỉ cần chạy riêng nếu muốn xem/đánh giá phần server.

## Chức năng giao diện demo

- **Khách:** xem phòng còn trống, tìm kiếm/lọc theo thông tin phòng, gửi yêu cầu thuê hoặc lịch hẹn xem phòng.
- **Chủ trọ:** xem dashboard, quản lý dãy/phòng và trạng thái phòng, tạo/kết thúc hợp đồng, lập hóa đơn theo chỉ số điện nước, theo dõi thanh toán, xem yêu cầu thuê và sửa chữa.
- **Người thuê:** xem hợp đồng, hóa đơn và biên lai, gửi yêu cầu sửa chữa.
- Dữ liệu demo được lưu ở trình duyệt. Nút đặt lại dữ liệu demo khôi phục trạng thái ban đầu trên trình duyệt đó.

## Yêu cầu

- Node.js 20.19+ (hoặc 22.12+) và npm.
- MongoDB Community chỉ cần nếu chạy API trong `server/`.

## Chạy giao diện React

Mở PowerShell tại thư mục dự án:

```powershell
cd client
npm install
npm run dev
```

Mở URL Vite hiển thị trong terminal (mặc định `http://127.0.0.1:5174`). Không cần MongoDB để demo giao diện.

### Tài khoản demo giao diện

Các nút vai trò trên website cho phép chuyển nhanh. Nếu đăng nhập thủ công:

| Vai trò | Email | Mật khẩu |
| --- | --- | --- |
| Chủ trọ | `chutro@anbinh.vn` | `123456` |
| Người thuê phòng P.202 | `duc@ptit.edu.vn` | `123456` |
| Người thuê phòng P.102 | `nam@gmail.com` | `123456` |
| Khách | Không cần đăng nhập | — |

Đây là tài khoản trình diễn phía client, không phải tài khoản xác thực của API.

## Chạy REST API riêng (tùy chọn)

1. Cài MongoDB Community và khởi động MongoDB tại `mongodb://127.0.0.1:27017`.
2. Mở một PowerShell khác tại thư mục dự án:

```powershell
cd server
npm install
Copy-Item .env.example .env
npm run seed
npm run dev
```

API mặc định chạy tại `http://localhost:5002`; health check: `http://localhost:5002/api/health`.

Tài khoản do seed tạo cho API:

| Vai trò | Email | Mật khẩu |
| --- | --- | --- |
| Chủ trọ | `chutro@demo.local` | `Demo@12345` |
| Người thuê | `nguoithue1@demo.local` | `Demo@12345` |
| Người thuê | `nguoithue2@demo.local` | `Demo@12345` |

Seed cập nhật dữ liệu mẫu trong MongoDB. Đây là dữ liệu riêng của API và không làm thay đổi dữ liệu `localStorage` trong giao diện.

## Cấu trúc

```text
client/       React, Vite, Tailwind CSS, Lucide React; demo lưu localStorage
server/       Express API, Mongoose models, MongoDB seed
docs/         Báo cáo PDF/DOCX, checklist và kịch bản demo
scripts/      Script cài đặt và tạo gói mã nguồn
```

Các API chính trong `server/` gồm xác thực, dãy/phòng, hợp đồng, hóa đơn, thống kê, sửa chữa và khách hỏi thuê. Xem chi tiết ở `server/routes/api.js`.

## Hồ sơ nộp

- Báo cáo PDF (không quá 20 trang) và DOCX chỉnh sửa được ở `docs/`.
- Kịch bản quay ở `docs/DEMO_SCRIPT.md`, lời dẫn ở `docs/NOI_DUNG_THUYET_TRINH.md`.
- Video demo là tệp riêng, không nằm trong ZIP mã nguồn.
- Checklist và giới hạn hiện tại của sản phẩm ở `docs/CHECKLIST_NOP_BAI.md`.

Tệp `.env`, thư viện cài đặt, bản dựng và dữ liệu tải lên không được đưa vào Git. Không sử dụng thông tin cá nhân thật trong dữ liệu demo.
