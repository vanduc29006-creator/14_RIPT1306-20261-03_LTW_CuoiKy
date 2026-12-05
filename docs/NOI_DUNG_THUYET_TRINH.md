# Lời dẫn thuyết trình — Nhóm 14

## Mở đầu

“Em là Nguyễn Văn Đức, mã sinh viên B25DCCC300, Nhóm 14. Đề tài của em là website Nhà Trọ An Bình, hỗ trợ khách tìm phòng và minh họa các nghiệp vụ quản lý nhà trọ. Phần giao diện được xây dựng bằng React, Vite, Tailwind CSS và Lucide React.”

## Khách tìm phòng

“Khách có thể xem các phòng còn trống, tìm kiếm và lọc thông tin phòng. Khi quan tâm, khách nhập thông tin để gửi yêu cầu thuê hoặc chọn lịch xem. Trong phiên bản trình diễn hiện tại, các thay đổi này được lưu ở localStorage của trình duyệt.”

## Chủ trọ

“Chủ trọ có dashboard và các khu vực quản lý dãy trọ, phòng, hợp đồng, điện nước, hóa đơn, yêu cầu liên hệ và sửa chữa. Các màn hình minh họa quy trình: cập nhật phòng, gắn người thuê với hợp đồng, nhập chỉ số, xem phí và theo dõi trạng thái thanh toán.”

## Người thuê

“Người thuê xem hợp đồng đang thuê, theo dõi chi tiết các hóa đơn và mở biên lai để in hoặc lưu PDF thông qua trình duyệt. Người thuê cũng có thể gửi yêu cầu sửa chữa và hình ảnh minh họa.”

## Kiến trúc và phạm vi

“Frontend React hiện chạy độc lập và lưu dữ liệu demo trong localStorage. Dự án cũng có thư mục server chứa REST API Express, Mongoose, MongoDB và script seed; phần giao diện mới hiện chưa kết nối tới API. Vì vậy dữ liệu trong giao diện và dữ liệu seed ở server là hai phần tách biệt. Website chưa được triển khai lên hosting.”

## Kết thúc

“Phiên bản trình diễn tập trung vào ba vai trò và các luồng nghiệp vụ chính của website quản lý nhà trọ. Đây là giới hạn hiện tại và cũng là hướng phát triển tiếp theo: tích hợp giao diện với API, triển khai cơ sở dữ liệu và đưa ứng dụng lên môi trường trực tuyến. Em xin kết thúc phần trình bày.”
