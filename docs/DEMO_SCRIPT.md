# Kịch bản quay demo (5–10 phút)

**Thời lượng gợi ý:** khoảng 7 phút
**Ứng dụng:** http://127.0.0.1:5174

| Thời gian | Thao tác | Lời dẫn |
| --- | --- | --- |
| 00:00–00:30 | Giới thiệu đề tài và mở trang An Bình | “Em là Nguyễn Văn Đức, B25DCCC300, Nhóm 14. Đề tài quản lý nhà trọ dùng React, Express và MongoDB. Video trình bày các luồng khách tìm phòng, chủ trọ và người thuê.” |
| 00:30–01:40 | Ở vai trò khách, lọc trạng thái và giá; chọn phòng trống, đặt lịch xem | “Danh sách phòng lấy từ API. Khách có thể lọc phòng và gửi lịch hẹn; thông tin được lưu thành lời nhắn để chủ trọ xử lý.” |
| 01:40–02:15 | Bấm **Chủ trọ**, mở tab lịch hẹn | “Nút vai trò dùng tài khoản demo đã seed. Chủ trọ xem lời nhắn mới và xác nhận khách cần liên hệ.” |
| 02:15–03:00 | Mở danh sách phòng, đổi trạng thái một phòng nếu cần | “Trạng thái phòng được cập nhật qua API, nên tải lại trang vẫn thấy dữ liệu mới.” |
| 03:00–04:10 | Mở hóa đơn; chọn tháng và phòng; nhập chỉ số mới; phát hành hóa đơn | “Server lấy chỉ số kỳ trước, áp giá điện nước và phí dịch vụ của tòa nhà, rồi tính tổng. Server từ chối hóa đơn trùng hoặc chỉ số giảm.” |
| 04:10–04:40 | Mở yêu cầu sửa chữa; cập nhật trạng thái một yêu cầu | “Chủ trọ theo dõi yêu cầu bảo trì, xem ảnh đính kèm và cập nhật tiến độ.” |
| 04:40–06:25 | Bấm **Người thuê**; xem hợp đồng, hóa đơn, mở biên lai; gửi yêu cầu sửa chữa kèm ảnh | “Người thuê chỉ nhận dữ liệu gắn với hợp đồng của tài khoản. Biên lai có thể in hoặc lưu PDF; yêu cầu sửa chữa được lưu vào cơ sở dữ liệu.” |
| 06:25–07:00 | Quay lại trang khách hoặc tóm tắt | “Các thao tác được nối với REST API và MongoDB. Phân quyền phía server bảo vệ nghiệp vụ của chủ trọ và dữ liệu riêng của người thuê.” |

## Chuẩn bị trước khi quay

1. Chạy MongoDB và trong thư mục server chạy npm run seed, sau đó npm run dev.
2. Trong thư mục client chạy npm run dev; mở http://127.0.0.1:5174.
3. Seed tạo phòng P101/P102/P302 đang thuê, P201/P202 còn trống, P301 bảo trì; tháng 12/2026 chưa có hóa đơn để demo tạo mới.
4. Quay màn hình 1280 × 720 trở lên, tắt thông báo desktop và không để lộ tài khoản cá nhân.
5. Dùng các nút vai trò để chuyển tài khoản demo; mật khẩu chung trong README là Demo@12345.
6. Kiểm tra video có tiếng thuyết minh và nằm trong khoảng 5–10 phút trước khi nộp.

**Lưu ý:** Video phải ghi lại website đang chạy và thao tác thực tế; không dùng Canvas preview hay dữ liệu chỉ nằm ở state cục bộ.
