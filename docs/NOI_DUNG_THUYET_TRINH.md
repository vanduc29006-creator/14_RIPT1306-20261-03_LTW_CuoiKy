# Lời dẫn thuyết trình và demo (khoảng 7 phút)

## Mở đầu (0:00–0:30)

“Em là Nguyễn Văn Đức, mã sinh viên B25DCCC300, Nhóm 14. Đề tài của em là website giới thiệu phòng trọ và quản lý vận hành Nhà Trọ An Bình. Hệ thống sử dụng React và Tailwind CSS cho giao diện, Node.js/Express cho API, MongoDB để lưu dữ liệu. Em xin trình bày ba vai trò và các luồng chính.”

## Khách tìm phòng (0:30–1:40)

“Khách xem danh sách phòng lấy từ máy chủ, lọc theo trạng thái và mức giá, sau đó gửi lịch hẹn xem phòng. API lưu tên, số điện thoại, phòng quan tâm và thời gian hẹn; chủ trọ có thể xem và xác nhận lời nhắn.”

## Chủ trọ (1:40–4:40)

“Chủ trọ đăng nhập bằng tài khoản demo. Bảng tổng quan hiển thị số phòng, tỷ lệ lấp đầy, số lời nhắn đang chờ và tổng giá thuê của các phòng đang có khách. Chủ trọ có thể đổi trạng thái phòng, xác nhận khách hỏi thuê, nhập chỉ số điện nước để phát hành hóa đơn và cập nhật tiến độ sửa chữa.”

“Phần hóa đơn sử dụng giá thuê cùng đơn giá điện, nước và phí dịch vụ lưu ở tòa nhà. Server tự lấy chỉ số kỳ trước, kiểm tra tháng trùng và chỉ số tăng hợp lệ trước khi lưu tổng tiền.”

## Người thuê (4:40–6:25)

“Người thuê chỉ xem hợp đồng, hóa đơn và yêu cầu sửa chữa thuộc tài khoản của mình. Biên lai có thể in hoặc lưu thành PDF. Khi báo sự cố, người thuê có thể mô tả tình trạng và gửi ảnh; chủ trọ nhìn thấy yêu cầu trong màn hình quản lý.”

## Kết thúc (6:25–7:00)

“Các luồng trong giao diện đều kết nối API và MongoDB; xác thực dùng JWT, mật khẩu băm bằng bcrypt và API kiểm tra quyền theo vai trò. Em xin kết thúc phần trình bày.”

## Trước khi trình bày

1. Chạy MongoDB, seed dữ liệu, rồi mở API và giao diện theo README.
2. Mở website tại http://127.0.0.1:5174.
3. Dùng nút vai trò để chuyển giữa khách, chủ trọ và người thuê demo.
4. Giữ video trong 5–10 phút; kiểm tra âm thanh và không để lộ tài khoản cá nhân.
