# Kịch bản quay demo — Nhà Trọ An Bình

**Thời lượng video đã quay:** khoảng 6 phút 37 giây
**Website:** `http://127.0.0.1:5174/` (chạy trên máy demo)
**Lưu ý:** Giao diện demo lưu dữ liệu ở `localStorage`; không mô tả thao tác như đang gửi dữ liệu tới MongoDB.

| Thời gian gợi ý | Thao tác | Lời dẫn |
| --- | --- | --- |
| 00:00–00:30 | Giới thiệu tên, mã sinh viên, nhóm và đề tài; mở trang chủ | “Em là Nguyễn Văn Đức, B25DCCC300, Nhóm 14. Đây là website Nhà Trọ An Bình, hỗ trợ khách tìm phòng và minh họa các luồng quản lý nhà trọ.” |
| 00:30–01:20 | Vai trò khách: tìm/lọc phòng, mở thông tin phòng trống, gửi yêu cầu thuê hoặc lịch xem | “Khách có thể xem phòng còn trống, lọc danh sách và gửi thông tin quan tâm. Dữ liệu trình diễn được lưu trên trình duyệt.” |
| 01:20–02:00 | Chuyển vai trò Chủ trọ; giới thiệu dashboard, số liệu và menu quản lý | “Chủ trọ xem tình hình phòng và truy cập các khu vực quản lý dãy, phòng, hợp đồng, hóa đơn, liên hệ và sửa chữa.” |
| 02:00–02:55 | Mở Dãy trọ/Phòng; xem trạng thái và form thêm phòng/dãy; thao tác cập nhật nếu thuận tiện | “Màn hình cho phép theo dõi thông tin từng dãy và trạng thái phòng. Đây là luồng minh họa trên dữ liệu mẫu ở trình duyệt.” |
| 02:55–03:40 | Mở Hợp đồng; trình bày danh sách, tạo hoặc kết thúc hợp đồng nếu cần | “Chủ trọ có thể gắn người thuê với phòng và theo dõi thời hạn hợp đồng.” |
| 03:40–04:45 | Mở Điện nước và Hóa đơn; trình bày chỉ số, tổng tiền, trạng thái; mở chi tiết/biên lai | “Hệ thống minh họa cách nhập chỉ số điện nước, xem các khoản phí và trạng thái thanh toán. Có thể in biên lai qua chức năng in của trình duyệt.” |
| 04:45–05:25 | Mở khu vực Khách liên hệ/Sửa chữa; duyệt yêu cầu và trạng thái | “Chủ trọ theo dõi lịch hẹn, yêu cầu thuê và sự cố do người thuê gửi.” |
| 05:25–06:15 | Chuyển Người thuê; xem hợp đồng, hóa đơn/biên lai và gửi yêu cầu sửa chữa | “Người thuê có màn hình riêng để xem hợp đồng, khoản phí và gửi yêu cầu sửa chữa.” |
| 06:15–06:37 | Tổng kết; nhắc phạm vi bản demo | “Đây là bản giao diện demo độc lập. Mã nguồn server Express/MongoDB được để riêng trong thư mục server và chưa tích hợp với giao diện này.” |

## Chuẩn bị phát lại

1. Tại thư mục `client/`, chạy `npm install` nếu chưa cài dependencies, rồi `npm run dev`.
2. Mở URL Vite ghi trong terminal, mặc định `http://127.0.0.1:5174/`.
3. Chuyển vai trò bằng các nút trên website; dữ liệu ban đầu nạp từ mã nguồn và sau đó lưu trong `localStorage`.
4. Muốn khôi phục dữ liệu demo, dùng nút đặt lại dữ liệu demo trên giao diện.
5. API server không cần chạy để xem giao diện. Nếu trình bày server, chạy riêng theo README và nói rõ chưa kết nối với client.

## Tài khoản giao diện

| Vai trò | Email | Mật khẩu |
| --- | --- | --- |
| Chủ trọ | `chutro@anbinh.vn` | `123456` |
| Người thuê P.202 | `duc@ptit.edu.vn` | `123456` |
| Người thuê P.102 | `nam@gmail.com` | `123456` |
| Khách | Không cần đăng nhập | — |
