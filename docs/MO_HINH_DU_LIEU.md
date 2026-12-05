# Mô hình dữ liệu trong đồ án

## Dữ liệu giao diện demo (`client/`)

Giao diện hiện dùng state React và lưu dữ liệu vào một khóa `localStorage` trong trình duyệt. Đây là dữ liệu trình diễn phía client, chưa đồng bộ với MongoDB.

| Nhóm dữ liệu | Thuộc tính tiêu biểu | Quan hệ/nghiệp vụ |
| --- | --- | --- |
| User | id, name, email, phone, role | Vai trò chủ trọ hoặc người thuê; tài khoản mẫu được khai báo trong client. |
| Block | id, name, address | Dãy trọ chứa các phòng. |
| Room | id, blockId, area, price, status, amenities | Phòng thuộc một dãy và có trạng thái trống/đang thuê/bảo trì. |
| Contract | id, roomId, tenantId, thời hạn, tiền cọc, status | Liên kết phòng với tài khoản người thuê. |
| Invoice | id, roomId, tenantId, tháng, chỉ số, chi phí, status | Chi tiết phí và trạng thái thanh toán cho kỳ thuê. |
| Ticket | id, roomId, tenantId, mô tả, ảnh, status | Yêu cầu sửa chữa của người thuê. |
| Inquiry | id, roomId, thông tin liên hệ, lịch xem, status | Khách quan tâm phòng và lịch hẹn. |

## Mô hình trong MongoDB (`server/`)

Phần server là REST API độc lập, dùng Mongoose. Các model nằm trong `server/models/index.js`:

| Collection | Thuộc tính chính | Mục đích |
| --- | --- | --- |
| users | name, email, phone, passwordHash, role | Tài khoản API; mật khẩu băm ở server. |
| buildings | name, address, owner, đơn giá | Dãy trọ và cấu hình phí. |
| rooms | building, code, area, price, status | Phòng thuộc dãy. |
| contracts | room, tenant, dates, deposit, status | Quan hệ thuê phòng. |
| invoices | room, contract, tenant, month, meters, amount, status | Hóa đơn theo kỳ. |
| repairs | room, tenant, description, images, status | Sự cố và yêu cầu sửa chữa. |
| leads | room, contact, message, status | Khách hỏi thuê. |

`server/seed.js` tạo dữ liệu mẫu trong MongoDB. **Hai mô hình hiện chưa được đồng bộ với nhau:** giao diện mới lưu tại localStorage và chưa gọi API server.
