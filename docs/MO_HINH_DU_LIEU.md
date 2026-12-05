# Mô hình dữ liệu

MongoDB sử dụng các collection do Mongoose tạo.

| Collection | Trường chính | Quan hệ và mục đích |
| --- | --- | --- |
| users | name, email, phone, passwordHash, role | Tài khoản chủ trọ và người thuê; email duy nhất, mật khẩu lưu dạng băm. |
| buildings | name, address, electricPrice, waterPrice, serviceFee, owner | Tòa nhà thuộc một chủ trọ; lưu đơn giá dịch vụ. |
| rooms | building, code, area, price, status, description, amenities | Phòng thuộc tòa nhà, có mã duy nhất trong từng tòa nhà. |
| contracts | room, tenant, startDate, endDate, rentPrice, deposit, status | Liên kết phòng với người thuê theo thời hạn. |
| invoices | room, contract, tenant, month, oldElectric, newElectric, electricPrice, oldWater, newWater, waterPrice, serviceFee, total, paid, paidAt | Hóa đơn điện nước theo tháng; một hóa đơn cho mỗi phòng và tháng. |
| repairrequests | room, tenant, description, images, status | Yêu cầu bảo trì gắn với phòng/người thuê; ảnh lưu ở server/uploads. |
| leads | room, name, phone, email, message, status | Lời nhắn và lịch hẹn từ khách quan tâm phòng. |

## Luồng chính

1. Một tòa nhà chứa nhiều phòng. Phòng có thể có các hợp đồng theo thời gian; hợp đồng hiệu lực làm phòng chuyển sang trạng thái đang thuê.
2. Hóa đơn gắn với phòng, hợp đồng, người thuê và tháng. Server lấy chỉ số kỳ trước, đơn giá của tòa nhà và tính tổng tiền.
3. Yêu cầu sửa chữa gắn với người thuê và phòng có hợp đồng hiệu lực. Server giới hạn ảnh tải lên.
4. Khách gửi lời nhắn hỏi phòng; chủ trọ cập nhật trạng thái liên hệ.
5. API xác thực tài khoản bằng JWT và giới hạn dữ liệu theo vai trò.
