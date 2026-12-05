# Mô hình dữ liệu

MongoDB sử dụng các collection do Mongoose tạo.

| Collection | Trường chính | Quan hệ và mục đích |
| --- | --- | --- |
| `users` | name, email, phone, passwordHash, role | Chủ trọ và người thuê. Email duy nhất; mật khẩu lưu dưới dạng băm. |
| `buildings` | name, address, electricPrice, waterPrice, serviceFee, owner | Mỗi tòa nhà thuộc một chủ trọ. |
| `rooms` | building, code, area, price, status, description, amenities | Phòng thuộc tòa nhà. Mã phòng duy nhất trong một tòa nhà. |
| `contracts` | room, tenant, startDate, endDate, rentPrice, deposit, status | Liên kết một phòng với một người thuê theo thời hạn hợp đồng, lưu giá thuê lúc ký. |
| `invoices` | room, contract, month, electric, water, serviceFee, rent, total, status, paidAt | Hóa đơn tháng. Phòng và tháng có ràng buộc duy nhất; tổng tiền tính phía máy chủ. |
| `repairrequests` | room, tenant, title, description, images, priority, status | Người thuê gửi yêu cầu, chủ trọ cập nhật trạng thái xử lý. |
| `leads` | name, phone, room, note, status | Lời nhắn từ khách quan tâm phòng trọ. |

## Luồng chính

1. Tòa nhà chứa nhiều phòng; phòng có thể được gắn với nhiều hợp đồng theo các khoảng thời gian khác nhau.
2. Hợp đồng lưu giá thuê tại thời điểm ký và liên kết người thuê với phòng.
3. Hóa đơn gắn với phòng, hợp đồng và tháng. Máy chủ tra giá phòng/tòa nhà để tính tiền thuê, điện, nước, dịch vụ và tổng cộng.
4. Yêu cầu sửa chữa gắn với phòng và người thuê; ảnh được lưu cục bộ trong `server/uploads`.
5. Người dùng có vai trò `landlord` hoặc `tenant`; API bảo vệ các thao tác theo vai trò.
