# Kịch bản quay demo (5–10 phút)

**Tên video đề xuất:** `Nhom14_RIPT1306_QuanLyNhaTro_Demo.mp4`  
**Thời lượng mục tiêu:** khoảng 7 phút  
**Bản demo:** giao diện tham khảo ở `/canvas-preview`; nghiệp vụ lưu DB ở trang chủ và khu vực đăng nhập.

| Thời gian | Thao tác | Lời dẫn gợi ý |
| --- | --- | --- |
| 00:00–00:30 | Mở `http://127.0.0.1:5175/canvas-preview` | Giới thiệu Nguyễn Văn Đức, B25DCCC300, Nhóm 14 và đề tài An Bình; nêu React, Express, MongoDB. |
| 00:30–01:15 | Chuyển Khách → Chủ trọ → Người thuê; thử đổi sáng/tối | Giới thiệu các luồng giao diện. Nói rõ đây là Canvas preview dùng state mẫu để minh họa thiết kế, không ghi vào database. |
| 01:15–02:00 | Mở trang chính `/`, tìm/lọc phòng và xem chi tiết | Cho thấy danh sách lấy từ API, thử tìm kiếm/bộ lọc và xem trang chi tiết. Có thể gửi lời nhắn demo. |
| 02:00–02:45 | Đăng nhập `chutro@demo.local` | Mật khẩu `Demo@12345`. Giới thiệu dashboard doanh thu, công nợ và thống kê. |
| 02:45–03:35 | Mở quản lý phòng và hợp đồng | Xem phòng, trạng thái, hợp đồng liên kết phòng và khách thuê. Không cần tạo nhiều bản ghi khi quay. |
| 03:35–04:40 | Mở hóa đơn, xem form chốt điện/nước và lịch sử | Giải thích tính tiền phía server, kiểm tra lỗi từng dòng và trạng thái thanh toán. Nêu doanh thu/công nợ dùng MongoDB aggregation. |
| 04:40–05:20 | Mở yêu cầu sửa chữa/lời nhắn | Xem yêu cầu và cập nhật trạng thái; nói về tải ảnh kèm yêu cầu. |
| 05:20–06:25 | Đăng xuất, vào `nguoithue1@demo.local` | Mật khẩu `Demo@12345`. Xem hợp đồng, hóa đơn và gửi yêu cầu sửa chữa. |
| 06:25–07:10 | Kết thúc tại khu vực người thuê hoặc trang chủ | Tóm tắt JWT/bcrypt, phân quyền và kiểm soát hóa đơn phòng khác (403); kết luận và cảm ơn. |

## Trước khi quay

1. Khởi động MongoDB, chạy `npm run seed` tại `server`, rồi mở API và client như README.
2. Mở cả Canvas preview và trang chính trước khi bắt đầu chia sẻ/quay.
3. Quay toàn màn hình ở tối thiểu 1280 × 720; kiểm tra micro và tắt thông báo.
4. Dùng tài khoản demo, không nhập mật khẩu cá nhân. Nêu dữ liệu minh họa là dữ liệu demo.
5. Tránh tạo nhiều dữ liệu mới khi quay; mỗi lần chạy seed cập nhật lại tài khoản/phòng mẫu nhưng không xóa toàn bộ collection.
6. Giữ thời lượng 5–10 phút và lưu tệp MP4 thật vào thư mục bài nộp.

**Lưu ý:** MP4 cần được ghi trên máy để thể hiện thao tác thật; tài liệu này chỉ là kịch bản quay.
