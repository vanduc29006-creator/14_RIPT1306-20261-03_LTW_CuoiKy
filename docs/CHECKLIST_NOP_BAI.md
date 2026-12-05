# Checklist trước khi nộp

## Gói mã nguồn

- [x] React/Vite client, Node.js/Express API và MongoDB/Mongoose.
- [x] Phân quyền khách, chủ trọ và người thuê; JWT và bcrypt.
- [x] Quản lý phòng, hợp đồng, hóa đơn, doanh thu/công nợ, yêu cầu sửa chữa và lời nhắn khách.
- [x] Form nhập chỉ số điện nước theo lô có phản hồi lỗi từng dòng.
- [x] Upload ảnh sửa chữa; kiểm tra loại tệp, dung lượng và số lượng ở server.
- [x] Có ít nhất hai pipeline aggregation: doanh thu theo tháng và công nợ kèm `$lookup`.
- [x] Có seed data và tài khoản demo; hướng dẫn cài đặt/run tại README.
- [x] Bản Canvas preview được đặt tại `/canvas-preview`; preview dùng state cục bộ, còn các trang nghiệp vụ full-stack gọi API.
- [x] ZIP loại `.env`, `node_modules`, `dist`, `.git` và tệp tạm.

## Tài liệu và trình diễn

- [x] Báo cáo PDF (tối đa 20 trang) và DOCX có thể chỉnh sửa trong `docs/`.
- [x] Mô hình dữ liệu và kịch bản demo 5–10 phút.
- [x] Lời dẫn thuyết trình trong `docs/NOI_DUNG_THUYET_TRINH.md`.
- [x] Tạo repo GitHub public [`14_RIPT1306-20261-03_LTW_CuoiKy`](https://github.com/vanduc29006-creator/14_RIPT1306-20261-03_LTW_CuoiKy); gửi link repo cho thầy.
- [ ] Quay video demo thật trên máy và thêm MP4 vào thư mục nộp.
- [ ] Đưa ZIP/PDF/video lên Drive theo hướng dẫn lớp và nộp link qua S-Link.
- [ ] Kiểm tra tên file, quyền chia sẻ link, hạn nộp và các yêu cầu riêng của giảng viên.

## Thông tin nhóm cần xác nhận

Thông tin hiện có: Nhóm 14 có một thành viên là Nguyễn Văn Đức (B25DCCC300). Yêu cầu ban đầu của đề bài ghi nhóm 3–4 người; cần xác nhận với giảng viên rằng làm cá nhân được chấp nhận. Không thêm tên thành viên chưa được cung cấp.

## Chạy trên máy mới

1. Cài Node.js 20.19+ (hoặc 22.12+) và MongoDB Community.
2. Chạy `scripts/setup.ps1` bằng PowerShell tại thư mục dự án.
3. Trong `server`, chạy `npm run seed`, rồi `npm run dev`.
4. Trong `client`, chạy `npm run dev`.
5. Mở `http://127.0.0.1:5175`; kiểm tra preview tại `/canvas-preview`.
