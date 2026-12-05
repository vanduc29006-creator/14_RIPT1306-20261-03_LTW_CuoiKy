# Kịch bản quay demo (5–10 phút)

**Thời lượng gợi ý:** khoảng 7 phút
**Ứng dụng:** http://127.0.0.1:5174

| Thời gian | Thao tác | Lời dẫn |
| --- | --- | --- |
| 00:00–00:30 | Giới thiệu đề tài và mở trang An Bình | “Em là Nguyễn Văn Đức, B25DCCC300, Nhóm 14. Đề tài quản lý nhà trọ dùng React, Express và MongoDB. Video trình bày các luồng khách tìm phòng, chủ trọ và người thuê.” |
| 00:30–01:35 | Ở vai trò khách, tìm phòng, lọc giá/diện tích; chọn phòng trống và gửi lịch hẹn | “Danh sách chỉ hiển thị phòng trống. Bộ lọc tra theo mã phòng, dãy trọ, giá và diện tích; lịch xem được lưu vào API.” |
| 01:35–02:20 | Bấm **Chủ trọ**, mở Tổng quan; chỉ doanh thu và công nợ | “Dashboard lấy doanh thu theo tháng và danh sách hóa đơn nợ từ MongoDB Aggregation.” |
| 02:20–03:10 | Mở Dãy trọ và Phòng; xem dãy, giá, diện tích, trạng thái; thêm phòng nếu cần | “Chủ trọ quản lý nhiều dãy và thông tin phòng. Phòng có lịch sử nghiệp vụ sẽ được bảo vệ khỏi xóa nhầm.” |
| 03:10–04:00 | Mở Hợp đồng; tạo hợp đồng cho phòng trống rồi kết thúc hợp đồng demo nếu cần | “Server chỉ nhận hợp đồng cho phòng trống, chặn hai hợp đồng hiệu lực cùng phòng và tự cập nhật trạng thái.” |
| 04:00–05:10 | Mở Điện nước & hóa đơn; chọn tháng, nhập số mới trên bảng tất cả phòng; phát hành | “Server lấy chỉ số kỳ trước, áp giá theo dãy, tính tổng, từ chối chỉ số giảm và báo lỗi tại từng phòng.” |
| 05:10–05:40 | Mở Khách hỏi thuê; xác nhận đã liên hệ | “Thông tin liên hệ của khách được gắn với phòng và chỉ chủ trọ sở hữu dãy mới xem được.” |
| 05:40–06:10 | Mở Sửa chữa; chuyển trạng thái một yêu cầu | “Chủ trọ xem mô tả/ảnh và cập nhật mới, đang xử lý hoặc xong.” |
| 06:10–07:00 | Bấm **Người thuê**; chuyển giữa phòng đang thuê, xem hợp đồng/hóa đơn và biên lai PDF | “Người thuê chỉ xem dữ liệu thuộc các hợp đồng của mình, có thể kiểm tra từng khoản và gửi yêu cầu sửa chữa.” |

## Chuẩn bị trước khi quay

1. Chạy MongoDB và trong thư mục server chạy npm run seed, sau đó npm run dev.
2. Trong thư mục client chạy npm run dev; mở http://127.0.0.1:5174.
3. Seed tạo phòng P101/P102/P302 đang thuê, P201/P202 còn trống, P301 bảo trì; tháng hiện tại chưa có hóa đơn để demo phát hành.
4. Quay màn hình 1280 × 720 trở lên, tắt thông báo desktop và không để lộ tài khoản cá nhân.
5. Dùng các nút vai trò để chuyển tài khoản demo; mật khẩu chung trong README là Demo@12345.
6. Kiểm tra video có tiếng thuyết minh và nằm trong khoảng 5–10 phút trước khi nộp.

**Lưu ý:** Video phải ghi lại website đang chạy và thao tác thực tế; không dùng Canvas preview hay dữ liệu chỉ nằm ở state cục bộ.
