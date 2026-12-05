# Checklist trước khi nộp

## Mã nguồn

- [x] Repo GitHub public có thư mục client, server, README, seed và hướng dẫn chạy.
- [x] Frontend đã thay bằng giao diện Nhà Trọ An Bình ở cổng 5174; các file Canvas và giao diện cũ đã gỡ khỏi client/src.
- [x] Giao diện kết nối API cho phòng, khách hỏi thuê, hóa đơn, hợp đồng người thuê và yêu cầu sửa chữa.
- [x] Có tài khoản demo cho chủ trọ và hai người thuê; seed cập nhật dữ liệu mẫu theo khóa.
- [x] README ghi yêu cầu môi trường, cách cài đặt/chạy và cách chạy seed.
- [x] ZIP dự án loại .env, node_modules, dist, .git và dữ liệu upload.

## Báo cáo và trình diễn

- [x] Báo cáo PDF không quá 20 trang và có DOCX chỉnh sửa được.
- [x] Có mô hình dữ liệu, lời dẫn thuyết trình và kịch bản demo 5–10 phút.
- [ ] Quay video demo thật từ website ở cổng 5174, kiểm tra độ dài và âm thanh.
- [ ] Tải ZIP, PDF và video lên Google Drive, sau đó nộp link Drive trên S-Link.
- [ ] Kiểm tra quyền truy cập Drive và thông tin nộp bài của giảng viên.
- [ ] Website chưa triển khai lên Vercel/Render; đây là mục khuyến khích, không bắt buộc.

## Thông tin nhóm

Nhóm 14 có một thành viên theo thông tin đã cung cấp: Nguyễn Văn Đức, B25DCCC300. Nếu lớp yêu cầu nhóm nhiều thành viên, xác nhận với giảng viên trước khi nộp.

## Chạy trên máy mới

1. Cài Node.js 20.19+ (hoặc 22.12+) và MongoDB Community.
2. Chạy scripts/setup.ps1 trong PowerShell tại thư mục dự án.
3. Trong server, chạy npm run seed và npm run dev.
4. Trong client, chạy npm run dev.
5. Mở http://127.0.0.1:5174; kiểm tra API tại http://localhost:5002/api/health.
