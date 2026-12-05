# Kịch bản thuyết trình và demo (khoảng 7 phút)

## Mở đầu (0:00–0:35)

“Em là Nguyễn Văn Đức, mã sinh viên B25DCCC300, Nhóm 14. Đề tài của em là website giới thiệu phòng trọ và quản lý vận hành nhà trọ An Bình. Hệ thống gồm giao diện React, API Node.js/Express và cơ sở dữ liệu MongoDB. Em sẽ đi qua phần tra cứu phòng, nghiệp vụ chủ trọ và trải nghiệm người thuê.”

## Giao diện tham khảo (0:35–1:20)

Mở `http://127.0.0.1:5175/canvas-preview`. Chuyển qua ba lựa chọn Khách, Chủ trọ, Người thuê; thử tìm/lọc phòng, đổi giao diện sáng/tối và mở một thao tác mẫu.

Lời dẫn: “Đây là bản xem trước giao diện tương tác theo thiết kế An Bình. Nó dùng dữ liệu minh họa để trình bày bố cục và các luồng thao tác; phần lưu dữ liệu thật nằm trong các màn hình full-stack tiếp theo.”

## Khách tra cứu phòng (1:20–2:00)

Mở trang chính `/`. Tìm phòng, thử bộ lọc giá/diện tích/trạng thái, mở chi tiết và gửi lời nhắn quan tâm nếu muốn tạo dữ liệu demo.

Lời dẫn: “Danh sách này lấy từ API. Bộ lọc và phân trang được xử lý ở server, trang chi tiết tra cứu theo mã phòng. Khách chưa đăng nhập có thể gửi thông tin để chủ trọ liên hệ.”

## Chủ trọ (2:00–4:35)

Đăng nhập `chutro@demo.local`, mật khẩu `Demo@12345`. Mở dashboard, chỉ các số liệu doanh thu/công nợ; lần lượt vào Phòng, Hợp đồng, Hóa đơn và Yêu cầu.

Lời dẫn: “Chủ trọ quản lý phòng và trạng thái, liên kết phòng với hợp đồng, chốt chỉ số điện nước để lập hóa đơn, rồi cập nhật tiến độ sửa chữa. Dashboard dùng aggregation trên MongoDB để tổng hợp doanh thu theo tháng và công nợ. Form chốt chỉ số kiểm tra lỗi từng dòng trước khi gửi.”

## Người thuê và phân quyền (4:35–6:10)

Đăng xuất, đăng nhập `nguoithue1@demo.local`, mật khẩu `Demo@12345`. Xem tổng quan/hợp đồng/hóa đơn; mở yêu cầu sửa chữa và gửi mô tả kèm ảnh nếu phù hợp.

Lời dẫn: “Người thuê chỉ thấy dữ liệu thuộc hợp đồng của mình. API xác thực JWT, mật khẩu được băm bằng bcrypt và route kiểm tra vai trò. Em đã kiểm tra trường hợp người thuê yêu cầu hóa đơn của phòng khác; API từ chối với HTTP 403.”

## Kết thúc (6:10–7:00)

“Đồ án có luồng công khai cho khách và hai khu vực quản lý theo vai trò. Phần giao diện, API, dữ liệu seed, báo cáo và hướng dẫn chạy được đóng gói cùng nhau. Em xin kết thúc phần trình bày và sẵn sàng trả lời câu hỏi.”

## Trước khi trình bày

1. Mở MongoDB, chạy `npm run seed` trong `server`.
2. Chạy `npm run dev` trong `server`, sau đó `npm run dev` trong `client`.
3. Mở Canvas preview và trang chính trước khi chia sẻ màn hình.
4. Giữ video trong 5–10 phút; kiểm tra âm thanh, độ phân giải và tránh để lộ tài khoản cá nhân.
5. Nêu rõ Canvas preview chỉ là dữ liệu mẫu; thao tác cần chứng minh lưu trữ thì thực hiện trong trang full-stack.
