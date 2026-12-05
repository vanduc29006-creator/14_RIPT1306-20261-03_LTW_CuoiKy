from __future__ import annotations

import html
import os
from pathlib import Path

from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_CELL_VERTICAL_ALIGNMENT, WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_RIGHT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (
    BaseDocTemplate,
    Frame,
    KeepTogether,
    PageBreak,
    PageTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
)


ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs"
DOCX_PATH = DOCS / "BaoCao_Nhom14_QuanLyNhaTro.docx"
PDF_PATH = DOCS / "BaoCao_Nhom14_QuanLyNhaTro.pdf"

INK = "213A35"
GREEN = "236C56"
MUTED = "748078"
PALE = "EEF3E8"
LINE = "DCE4DC"

PAGES = [
    [
        ("cover", "BÁO CÁO ĐỒ ÁN LẬP TRÌNH WEB", "HỆ THỐNG QUẢN LÝ NHÀ TRỌ AN BÌNH", "RIPT1306 - Lập trình Web", "Nhóm 14", "Nguyễn Văn Đức", "B25DCCC300", "Tháng 12 năm 2026"),
    ],
    [
        ("h1", "1. Tổng quan đề tài"),
        ("lead", "Xây dựng website hỗ trợ khách tìm phòng và giúp chủ trọ quản lý các hoạt động cơ bản trên một hệ thống thống nhất."),
        ("h2", "Bối cảnh và vấn đề"),
        ("p", "Thông tin phòng, hợp đồng, tiền điện nước và yêu cầu sửa chữa thường được lưu ở nhiều nơi. Cách làm này khiến người thuê khó theo dõi khoản cần thanh toán, còn chủ trọ mất thời gian kiểm tra tình trạng phòng và tổng hợp số liệu."),
        ("h2", "Mục tiêu"),
        ("bullets", ["Cho khách tìm phòng còn trống theo từ khóa, khoảng giá và diện tích rồi gửi thông tin liên hệ.", "Cho chủ trọ quản lý nhiều dãy trọ, phòng, hợp đồng, hóa đơn và yêu cầu sửa chữa.", "Cho người thuê xem các hợp đồng đang hiệu lực, chi tiết hóa đơn và tiến độ sửa chữa.", "Tính tiền thuê, điện, nước và phí dịch vụ ở máy chủ; lưu dữ liệu bằng MongoDB."]),
        ("h2", "Phạm vi phiên bản"),
        ("p", "Bản hiện tại là ứng dụng web chạy cục bộ, có dữ liệu mẫu và tài khoản demo. Phạm vi tập trung vào một quy trình nhà trọ nhỏ, không tích hợp thanh toán trực tuyến, ký hợp đồng điện tử hoặc dịch vụ lưu trữ ảnh bên ngoài."),
        ("callout", "Đề tài: Website giới thiệu phòng trọ và quản lý vận hành nhà trọ. Dữ liệu trong bản demo là dữ liệu minh họa."),
    ],
    [
        ("h1", "2. Người dùng và yêu cầu"),
        ("p", "Hệ thống có ba nhóm sử dụng. Khách chưa đăng nhập chỉ truy cập thông tin công khai; thao tác quản trị yêu cầu tài khoản và token xác thực."),
        ("table", [
            ["Vai trò", "Nhu cầu chính", "Chức năng"],
            ["Khách", "Tìm phòng và đặt lịch xem", "Chỉ xem phòng trống; lọc theo từ khóa, giá, diện tích; gửi thông tin liên hệ"],
            ["Người thuê", "Theo dõi thuê phòng", "Chọn hợp đồng đang thuê, xem chi tiết hóa đơn, in biên lai, gửi yêu cầu sửa chữa kèm ảnh"],
            ["Chủ trọ", "Quản lý vận hành", "Quản lý dãy/phòng/hợp đồng, lập hóa đơn hàng loạt, theo dõi doanh thu, công nợ và sửa chữa"],
        ]),
        ("h2", "Yêu cầu chức năng"),
        ("numbered", ["Đăng nhập tài khoản demo theo vai trò, đăng xuất về phiên khách và khôi phục phiên JWT.", "Khách chỉ xem phòng trống, lọc theo từ khóa, giá và diện tích rồi gửi lịch hẹn.", "Chủ trọ thêm/sửa/xóa dãy trọ và phòng; trạng thái phòng phải khớp với hợp đồng hiệu lực.", "Chủ trọ tạo hoặc kết thúc hợp đồng cho phòng; một phòng không thể có hai hợp đồng đang hiệu lực.", "Nhập chỉ số điện/nước cho các phòng đang thuê trên một bảng; server ngăn chỉ số giảm và hóa đơn trùng phòng-tháng.", "Ghi nhận đã thu và xem doanh thu/công nợ qua các truy vấn tổng hợp MongoDB.", "Người thuê xem hợp đồng, từng khoản hóa đơn, in biên lai và gửi yêu cầu sửa chữa có ảnh.", "Giới hạn dữ liệu hợp đồng/hóa đơn/yêu cầu theo người thuê đăng nhập; chặn truy cập sang tài khoản khác."]),
        ("h2", "Yêu cầu phi chức năng"),
        ("p", "Giao diện responsive, tiếng Việt, tiền tệ VND; API trả lỗi có thông báo; mật khẩu được băm; quyền chủ trọ/người thuê được kiểm tra ở máy chủ."),
    ],
    [
        ("h1", "3. Thiết kế hệ thống"),
        ("h2", "Kiến trúc ba lớp"),
        ("table", [
            ["Lớp", "Công nghệ", "Trách nhiệm"],
            ["Giao diện", "React 18, Vite, Tailwind CSS, Lucide React", "Một ứng dụng responsive có ba luồng vai trò và gọi API"],
            ["Máy chủ", "Node.js, Express, JWT, Mongoose", "Xác thực, phân quyền, kiểm tra dữ liệu, tính hóa đơn, cung cấp REST API"],
            ["Cơ sở dữ liệu", "MongoDB", "Lưu tài khoản, tòa nhà, phòng, hợp đồng, hóa đơn, yêu cầu và lời nhắn"],
        ]),
        ("callout", "Trình duyệt React  →  REST API Express  →  Mongoose  →  MongoDB"),
        ("h2", "Mô hình dữ liệu"),
        ("table", [
            ["Collection", "Trường và quan hệ trọng tâm"],
            ["User", "Tên, email duy nhất, số điện thoại, mật khẩu băm, vai trò"],
            ["Building / Room", "Tòa nhà thuộc chủ trọ; phòng thuộc tòa nhà, có mã, giá, diện tích, trạng thái"],
            ["Contract", "Liên kết phòng và người thuê; thời hạn, giá thuê lúc ký, tiền cọc, trạng thái"],
            ["Invoice", "Phòng, hợp đồng, người thuê, tháng, chỉ số và đơn giá điện/nước, tổng tiền, đã thu"],
            ["RepairRequest / Lead", "Yêu cầu sửa chữa của người thuê; lời nhắn và trạng thái chăm sóc khách"],
        ]),
        ("p", "Ràng buộc đáng chú ý: mã phòng duy nhất trong từng tòa nhà; một hóa đơn cho mỗi phòng trong một tháng; chỉ tạo hợp đồng khi phòng trống và chưa có hợp đồng hiệu lực."),
    ],
    [
        ("h1", "4. Luồng nghiệp vụ"),
        ("h2", "Tìm và hỏi thuê phòng"),
        ("numbered", ["Khách xem các phòng trống, lọc theo từ khóa, khoảng giá và diện tích.", "Khách chọn phòng, nhập tên, số điện thoại và thời gian mong muốn.", "API lưu yêu cầu vào collection Lead cùng phòng được hỏi thuê; chủ trọ cập nhật trạng thái liên hệ."]),
        ("h2", "Quản lý dãy trọ, phòng và hợp đồng"),
        ("numbered", ["Chủ trọ thêm dãy trọ và khai báo giá điện, nước, phí dịch vụ.", "Chủ trọ tạo phòng, cập nhật giá/diện tích/mô tả và chuyển phòng trống sang đang sửa khi cần.", "Chủ trọ chọn phòng trống, người thuê, ngày bắt đầu/kết thúc và tiền cọc để tạo hợp đồng.", "Máy chủ chỉ tạo một hợp đồng hiệu lực cho mỗi phòng và chuyển phòng sang đang thuê.", "Khi kết thúc hợp đồng, máy chủ cập nhật hợp đồng và chuyển phòng về trống."]),
        ("h2", "Lập hóa đơn điện nước"),
        ("numbered", ["Chủ trọ chọn tháng trên bảng chung và nhập chỉ số mới cho tất cả phòng đang thuê.", "Giao diện báo lỗi theo từng dòng; máy chủ lấy chỉ số kỳ trước, đơn giá dãy trọ, giá thuê phòng và phí dịch vụ.", "Máy chủ từ chối chỉ số giảm, ghi lùi khi đã có kỳ sau hoặc hóa đơn trùng; tổng tiền được tính phía server.", "Chủ trọ ghi nhận hóa đơn đã thu; người thuê xem các khoản tiền và trạng thái thanh toán."]),
        ("h2", "Yêu cầu sửa chữa"),
        ("p", "Người thuê mô tả sự cố trong phòng đang có hợp đồng hiệu lực và có thể gửi ảnh. Máy chủ chỉ nhận JPG, PNG hoặc WEBP, giới hạn 5 ảnh, mỗi ảnh tối đa 5 MB. Chủ trọ cập nhật trạng thái: mới, đang xử lý hoặc đã xong."),
    ],
    [
        ("h1", "5. Triển khai và bảo vệ dữ liệu"),
        ("h2", "Các khu vực giao diện"),
        ("bullets", ["Khách: chỉ thấy phòng còn trống; tìm theo mã phòng, dãy hoặc mô tả; lọc khoảng giá/diện tích và gửi lịch hẹn.", "Chủ trọ: dashboard phòng trống, doanh thu và công nợ; quản lý dãy trọ, phòng, hợp đồng, điện nước, hóa đơn, khách hỏi thuê và sửa chữa.", "Người thuê: xem/chuyển giữa các hợp đồng hiệu lực, hóa đơn theo phòng, chi tiết từng khoản, biên lai in/PDF và yêu cầu sửa chữa.", "Giao diện responsive, có chế độ sáng/tối và thông báo lỗi từ API."]),
        ("h2", "Tổ chức mã nguồn"),
        ("table", [
            ["Thư mục", "Nội dung"],
            ["client/src/App.jsx", "Giao diện một trang với luồng khách, chủ trọ và người thuê"],
            ["client/src/api và context", "Kết nối REST API và trạng thái phiên JWT"],
            ["server/models", "Schema và ràng buộc Mongoose"],
            ["server/routes/api.js", "REST API và luồng nghiệp vụ"],
            ["server/middleware", "Xác thực, phân quyền và tải ảnh"],
        ]),
        ("h2", "Bảo vệ dữ liệu"),
        ("bullets", ["Mật khẩu băm với bcrypt; token JWT có hạn sử dụng.", "API kiểm tra vai trò và quyền sở hữu cho các thao tác quản trị.", "Chỉ nhận một số định dạng ảnh; giới hạn dung lượng và số lượng.", "Tệp bí mật `.env`, gói cài đặt và ảnh tải lên được loại khỏi Git."]),
        ("callout", "Trước khi triển khai công khai cần thay JWT_SECRET, cấu hình HTTPS/CORS, sao lưu cơ sở dữ liệu và lưu ảnh bền vững."),
    ],
    [
        ("h1", "6. Cài đặt và tài khoản minh họa"),
        ("h2", "Môi trường cần có"),
        ("bullets", ["Windows, Node.js 20.19 trở lên (hoặc 22.12 trở lên) và npm.", "MongoDB Community Server chạy tại mongodb://127.0.0.1:27017.", "Mã nguồn trong thư mục `Nhom14_RIPT1306-20261-03_LTW_CuoiKy`." ]),
        ("h2", "Khởi chạy"),
        ("numbered", ["Chạy `scripts/setup.ps1` trong PowerShell để tạo tệp môi trường mẫu và cài phụ thuộc.", "Tại thư mục server, chạy `npm run seed`, sau đó `npm run dev`.", "Ở cửa sổ PowerShell khác, tại thư mục client, chạy `npm run dev`.", "Mở http://127.0.0.1:5174. API health: http://localhost:5002/api/health."]),
        ("table", [
            ["Vai trò", "Tài khoản demo", "Mật khẩu"],
            ["Khách tìm phòng", "Không cần đăng nhập", "Không áp dụng"],
            ["Chủ trọ", "chutro@demo.local", "Demo@12345"],
            ["Người thuê phòng 101", "nguoithue1@demo.local", "Demo@12345"],
            ["Người thuê phòng 102", "nguoithue2@demo.local", "Demo@12345"],
        ]),
        ("p", "Seed có thể chạy lại để khôi phục dữ liệu mẫu. Tài khoản chủ trọ demo dùng cho máy cục bộ; không dùng dữ liệu mẫu cho người dùng thật."),
        ("h2", "Tài liệu trình diễn"),
        ("p", "Kịch bản thao tác 5-10 phút, lời dẫn và checklist quay nằm trong `docs/DEMO_SCRIPT.md`. Tệp video cần ghi hình từ ứng dụng đang chạy."),
    ],
    [
        ("h1", "7. Đối chiếu yêu cầu kỹ thuật"),
        ("p", "Bảng dưới đây liên kết trực tiếp các tiêu chí kỹ thuật của đề bài với phần triển khai trong mã nguồn."),
        ("table", [
            ["Tiêu chí", "Phần đáp ứng trong dự án"],
            ["Ba luồng vai trò", "Khách, chủ trọ và người thuê được kết nối với tài khoản phiên phù hợp."],
            ["Tra cứu và đặt lịch", "GET /api/rooms trả danh sách phòng; POST /api/leads lưu yêu cầu xem phòng."],
            ["Dãy trọ và phòng", "POST/PUT/DELETE /api/buildings và /api/rooms hỗ trợ quản lý; máy chủ giới hạn theo chủ sở hữu."],
            ["Hợp đồng", "POST /api/contracts tạo hợp đồng và giữ phòng; PATCH /api/contracts/:id/terminate kết thúc và trả phòng về trống."],
            ["Hóa đơn điện nước", "POST /api/invoices/bulk nhận nhiều dòng; server lấy chỉ số kỳ trước, tính tổng và chống chỉ số giảm/trùng phòng-tháng."],
            ["Dashboard", "GET /api/stats/revenue và /api/stats/debts tổng hợp doanh thu đã thu và hóa đơn còn nợ bằng MongoDB."],
            ["Phân quyền dữ liệu", "JWT, bcrypt, middleware theo vai trò; hóa đơn và yêu cầu của người thuê được giới hạn theo tài khoản."],
            ["Yêu cầu sửa chữa", "Multer giới hạn ảnh theo loại tệp, tối đa 5 ảnh và 5 MB mỗi ảnh."],
        ]),
        ("p", "Đường dẫn mã nguồn đối chiếu: client/src/App.jsx, client/src/api/client.js, client/src/context/AuthContext.jsx, server/routes/api.js, server/models/index.js và server/middleware/upload.js."),
    ],
    [
        ("h1", "8. Đánh giá và hướng phát triển"),
        ("h2", "Kịch bản nghiệm thu đề xuất"),
        ("table", [
            ["Mã", "Thao tác cần kiểm tra", "Kết quả mong đợi"],
            ["AT-01", "Khách lọc phòng và đặt lịch xem", "Lời nhắn được lưu và hiển thị cho chủ trọ"],
            ["AT-02", "Chuyển qua ba vai trò demo", "Giao diện thay đổi theo phiên; API yêu cầu token cho dữ liệu riêng"],
            ["AT-03", "Chủ trọ tạo/kết thúc hợp đồng và sửa trạng thái phòng", "Phòng chỉ chuyển đang thuê khi có hợp đồng hiệu lực; khi kết thúc hợp đồng thì về trống"],
            ["AT-04", "Nhập hóa đơn hàng loạt với chỉ số hợp lệ/giảm/trùng tháng", "Server tính tổng; dòng lỗi được báo riêng; chỉ số giảm và phòng-tháng trùng bị từ chối"],
            ["AT-05", "Người thuê gửi yêu cầu sửa chữa", "Yêu cầu và ảnh liên kết với phòng đang thuê; chủ trọ cập nhật tiến độ"],
            ["AT-06", "Người thuê yêu cầu hóa đơn của phòng khác", "API trả HTTP 403 Forbidden"],
            ["AT-07", "Mở thống kê doanh thu và công nợ", "Aggregation trả doanh thu theo tháng và danh sách nợ đã nối thông tin phòng/người thuê"],
            ["AT-08", "Khách thử mở phòng đang thuê hoặc đang sửa", "Danh sách công khai không trả phòng đó; API chi tiết cũng từ chối"],
        ]),
        ("p", "Các dòng trên là kịch bản nghiệm thu để chạy trên máy sau khi cài đặt; báo cáo không ghi nhận kết quả kiểm thử tự động."),
        ("h2", "Giới hạn và hướng phát triển"),
        ("bullets", ["Bản hiện tại chạy cục bộ, chưa triển khai hosting hoặc tên miền.", "Có thể bổ sung thanh toán trực tuyến, hợp đồng điện tử và thông báo email.", "Có thể chuyển ảnh sang object storage, bổ sung sao lưu, nhật ký hoạt động và giới hạn tần suất API."]),
        ("h2", "Kết luận"),
        ("p", "Đồ án xây dựng được luồng quản lý nhà trọ cơ bản từ khâu tìm phòng đến quản lý hợp đồng, hóa đơn, công nợ và sửa chữa. Kiến trúc React, Express và MongoDB cho phép mở rộng thêm nghiệp vụ khi có yêu cầu."),
        ("signature", "Nguyễn Văn Đức  |  B25DCCC300  |  Nhóm 14"),
    ],
]


def set_cell_shading(cell, fill: str) -> None:
    props = cell._tc.get_or_add_tcPr()
    shading = OxmlElement("w:shd")
    shading.set(qn("w:fill"), fill)
    props.append(shading)


def set_cell_border(cell, color: str = LINE) -> None:
    tc_pr = cell._tc.get_or_add_tcPr()
    borders = tc_pr.first_child_found_in("w:tcBorders")
    if borders is None:
        borders = OxmlElement("w:tcBorders")
        tc_pr.append(borders)
    for edge in ("top", "left", "bottom", "right", "insideH", "insideV"):
        tag = "w:" + edge
        element = borders.find(qn(tag))
        if element is None:
            element = OxmlElement(tag)
            borders.append(element)
        element.set(qn("w:val"), "single")
        element.set(qn("w:sz"), "5")
        element.set(qn("w:color"), color)


def set_run_font(run, size: float = 10.5, bold: bool = False, color: str = INK, name: str = "Times New Roman") -> None:
    run.font.name = name
    run._element.rPr.rFonts.set(qn("w:eastAsia"), name)
    run.font.size = Pt(size)
    run.bold = bold
    run.font.color.rgb = RGBColor.from_string(color)


def add_page_number(paragraph) -> None:
    paragraph.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    run = paragraph.add_run("Trang ")
    set_run_font(run, 8, color=MUTED)
    field = OxmlElement("w:fldSimple")
    field.set(qn("w:instr"), "PAGE")
    paragraph._p.append(field)


def docx_table(doc: Document, rows: list[list[str]]) -> None:
    table = doc.add_table(rows=len(rows), cols=len(rows[0]))
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = True
    for row_index, values in enumerate(rows):
        for col_index, value in enumerate(values):
            cell = table.cell(row_index, col_index)
            cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
            cell.text = ""
            paragraph = cell.paragraphs[0]
            paragraph.paragraph_format.space_after = Pt(3)
            paragraph.paragraph_format.space_before = Pt(3)
            run = paragraph.add_run(value)
            set_run_font(run, 9.3, bold=(row_index == 0), color=("FFFFFF" if row_index == 0 else INK))
            if row_index == 0:
                set_cell_shading(cell, GREEN)
            elif row_index % 2 == 0:
                set_cell_shading(cell, "F5F7F2")
            set_cell_border(cell)
    doc.add_paragraph().paragraph_format.space_after = Pt(1)


def add_docx_block(doc: Document, block: tuple) -> None:
    kind, value, *extra = block
    if kind == "cover":
        title, subtitle, course, group, name, student_id, month = (value, *extra)
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(95)
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        set_run_font(p.add_run(title), 13, True, GREEN, "Arial")
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(24)
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        set_run_font(p.add_run(subtitle), 27, True, INK, "Arial")
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(18)
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        set_run_font(p.add_run(course), 15, False, MUTED, "Arial")
        for line in (group, f"Sinh viên thực hiện: {name}", f"Mã sinh viên: {student_id}", month):
            p = doc.add_paragraph()
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            p.paragraph_format.space_before = Pt(12)
            set_run_font(p.add_run(line), 12 if line != month else 10, line == group, INK)
    elif kind in ("h1", "h2"):
        p = doc.add_paragraph()
        p.paragraph_format.keep_with_next = True
        p.paragraph_format.space_before = Pt(11 if kind == "h1" else 9)
        p.paragraph_format.space_after = Pt(6)
        set_run_font(p.add_run(value), 16 if kind == "h1" else 12, True, GREEN if kind == "h1" else INK, "Arial")
    elif kind in ("p", "lead"):
        p = doc.add_paragraph()
        p.paragraph_format.space_after = Pt(7)
        p.paragraph_format.line_spacing = 1.12
        set_run_font(p.add_run(value), 12 if kind == "lead" else 10.5, kind == "lead", INK)
    elif kind in ("bullets", "numbered"):
        for index, item in enumerate(value, 1):
            p = doc.add_paragraph()
            p.paragraph_format.left_indent = Inches(.22)
            p.paragraph_format.first_line_indent = Inches(-.18)
            p.paragraph_format.space_after = Pt(4)
            p.paragraph_format.line_spacing = 1.08
            prefix = "•  " if kind == "bullets" else f"{index}.  "
            set_run_font(p.add_run(prefix + item), 10.3)
    elif kind == "table":
        docx_table(doc, value)
    elif kind == "callout":
        table = doc.add_table(rows=1, cols=1)
        cell = table.cell(0, 0)
        set_cell_shading(cell, PALE)
        set_cell_border(cell, "C7D7C9")
        p = cell.paragraphs[0]
        p.paragraph_format.space_after = Pt(7)
        p.paragraph_format.space_before = Pt(7)
        set_run_font(p.add_run(value), 10.5, True, GREEN)
        doc.add_paragraph().paragraph_format.space_after = Pt(1)
    elif kind == "signature":
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
        p.paragraph_format.space_before = Pt(14)
        set_run_font(p.add_run(value), 10.5, True, GREEN)


def make_docx() -> None:
    doc = Document()
    section = doc.sections[0]
    section.page_width = Inches(8.5)
    section.page_height = Inches(11)
    section.top_margin = Inches(.72)
    section.bottom_margin = Inches(.72)
    section.left_margin = Inches(.82)
    section.right_margin = Inches(.82)
    section.different_first_page_header_footer = True
    normal = doc.styles["Normal"]
    normal.font.name = "Times New Roman"
    normal._element.rPr.rFonts.set(qn("w:eastAsia"), "Times New Roman")
    normal.font.size = Pt(10.5)
    normal.font.color.rgb = RGBColor.from_string(INK)
    header = section.header.paragraphs[0]
    header.text = "RIPT1306  |  HỆ THỐNG QUẢN LÝ NHÀ TRỌ AN BÌNH"
    for run in header.runs:
        set_run_font(run, 8, True, MUTED, "Arial")
    footer = section.footer.paragraphs[0]
    footer.text = "Nhóm 14  |  Nguyễn Văn Đức  |  B25DCCC300"
    for run in footer.runs:
        set_run_font(run, 8, color=MUTED)
    add_page_number(section.footer.add_paragraph())
    for page_index, blocks in enumerate(PAGES):
        if page_index:
            doc.add_page_break()
        for block in blocks:
            add_docx_block(doc, block)
    doc.save(DOCX_PATH)


def pdf_register_fonts() -> str:
    regular = Path(os.environ.get("WINDIR", r"C:\Windows")) / "Fonts" / "arial.ttf"
    bold = Path(os.environ.get("WINDIR", r"C:\Windows")) / "Fonts" / "arialbd.ttf"
    if not regular.exists() or not bold.exists():
        raise FileNotFoundError("Không tìm thấy Arial TTF để nhúng tiếng Việt trong PDF.")
    pdfmetrics.registerFont(TTFont("ReportArial", str(regular)))
    pdfmetrics.registerFont(TTFont("ReportArial-Bold", str(bold)))
    pdfmetrics.registerFontFamily("ReportArial", normal="ReportArial", bold="ReportArial-Bold", italic="ReportArial", boldItalic="ReportArial-Bold")
    return "ReportArial"


def safe_pdf_text(text: str) -> str:
    for bad, replacement in (("\u2010", "-"), ("\u2011", "-"), ("\u2012", "-"), ("\u2013", "-"), ("\u2014", "-"), ("\u2212", "-")):
        text = text.replace(bad, replacement)
    return html.escape(text).replace("\n", "<br/>")


def make_pdf() -> None:
    font = pdf_register_fonts()
    styles = getSampleStyleSheet()
    styles.add(ParagraphStyle(name="ReportH1", fontName="ReportArial-Bold", fontSize=17, leading=21, textColor=colors.HexColor("#" + GREEN), spaceAfter=12, keepWithNext=True))
    styles.add(ParagraphStyle(name="ReportH2", fontName="ReportArial-Bold", fontSize=11.4, leading=14, textColor=colors.HexColor("#" + INK), spaceBefore=8, spaceAfter=5, keepWithNext=True))
    styles.add(ParagraphStyle(name="ReportBody", fontName=font, fontSize=9.6, leading=13.5, textColor=colors.HexColor("#" + INK), spaceAfter=7))
    styles.add(ParagraphStyle(name="ReportLead", fontName="ReportArial-Bold", fontSize=11, leading=16, textColor=colors.HexColor("#" + INK), spaceAfter=10))
    styles.add(ParagraphStyle(name="ReportBullet", fontName=font, fontSize=9.2, leading=13, leftIndent=12, firstLineIndent=-8, textColor=colors.HexColor("#" + INK), spaceAfter=4))
    styles.add(ParagraphStyle(name="ReportCallout", fontName="ReportArial-Bold", fontSize=9.4, leading=13, textColor=colors.HexColor("#" + GREEN), leftIndent=2, rightIndent=2))
    styles.add(ParagraphStyle(name="ReportCell", fontName=font, fontSize=8, leading=10.2, textColor=colors.HexColor("#" + INK)))
    styles.add(ParagraphStyle(name="ReportCellHead", fontName="ReportArial-Bold", fontSize=8, leading=10.2, textColor=colors.white))
    styles.add(ParagraphStyle(name="CoverSmall", fontName="ReportArial-Bold", fontSize=12, leading=16, alignment=TA_CENTER, textColor=colors.HexColor("#" + GREEN)))
    styles.add(ParagraphStyle(name="CoverTitle", fontName="ReportArial-Bold", fontSize=26, leading=32, alignment=TA_CENTER, textColor=colors.HexColor("#" + INK)))
    styles.add(ParagraphStyle(name="CoverSub", fontName=font, fontSize=14, leading=20, alignment=TA_CENTER, textColor=colors.HexColor("#" + MUTED)))
    styles.add(ParagraphStyle(name="CoverMeta", fontName=font, fontSize=11, leading=20, alignment=TA_CENTER, textColor=colors.HexColor("#" + INK)))
    styles.add(ParagraphStyle(name="Signature", fontName="ReportArial-Bold", fontSize=9.5, leading=13, alignment=TA_RIGHT, textColor=colors.HexColor("#" + GREEN)))

    class ReportDoc(BaseDocTemplate):
        def __init__(self, filename: str):
            super().__init__(filename, pagesize=A4, leftMargin=19 * mm, rightMargin=19 * mm, topMargin=19 * mm, bottomMargin=18 * mm, title="Báo cáo đồ án RIPT1306 - Nhóm 14", author="Nguyễn Văn Đức")
            frame = Frame(self.leftMargin, self.bottomMargin, self.width, self.height, id="normal", leftPadding=0, rightPadding=0, topPadding=0, bottomPadding=0)
            self.addPageTemplates([PageTemplate(id="main", frames=[frame], onPage=self.draw_page)])

        def draw_page(self, canvas, doc):
            canvas.saveState()
            width, height = A4
            if doc.page == 1:
                canvas.setFillColor(colors.HexColor("#" + PALE))
                canvas.circle(width + 5 * mm, height - 8 * mm, 55 * mm, stroke=0, fill=1)
                canvas.setFillColor(colors.HexColor("#" + GREEN))
                canvas.rect(0, height - 12 * mm, width, 12 * mm, stroke=0, fill=1)
                canvas.setFillColor(colors.HexColor("#D7EFAA"))
                canvas.circle(18 * mm, 24 * mm, 20 * mm, stroke=0, fill=1)
            else:
                canvas.setStrokeColor(colors.HexColor("#" + LINE))
                canvas.line(19 * mm, height - 13 * mm, width - 19 * mm, height - 13 * mm)
                canvas.setFont("ReportArial-Bold", 7.5)
                canvas.setFillColor(colors.HexColor("#" + MUTED))
                canvas.drawString(19 * mm, height - 10 * mm, "RIPT1306  |  HỆ THỐNG QUẢN LÝ NHÀ TRỌ AN BÌNH")
                canvas.line(19 * mm, 13 * mm, width - 19 * mm, 13 * mm)
                canvas.setFont("ReportArial", 7.5)
                canvas.drawString(19 * mm, 8 * mm, "Nhóm 14  |  Nguyễn Văn Đức  |  B25DCCC300")
                canvas.drawRightString(width - 19 * mm, 8 * mm, f"Trang {doc.page}")
            canvas.restoreState()

    story = []
    for page_index, blocks in enumerate(PAGES):
        if page_index:
            story.append(PageBreak())
        for block in blocks:
            kind, value, *extra = block
            if kind == "cover":
                title, subtitle, course, group, name, student_id, month = (value, *extra)
                story.extend([Spacer(1, 52 * mm), Paragraph(safe_pdf_text(title), styles["CoverSmall"]), Spacer(1, 13 * mm), Paragraph(safe_pdf_text(subtitle), styles["CoverTitle"]), Spacer(1, 8 * mm), Paragraph(safe_pdf_text(course), styles["CoverSub"]), Spacer(1, 15 * mm)])
                story.append(Paragraph("<b>" + safe_pdf_text(group) + "</b><br/>Sinh viên thực hiện: " + safe_pdf_text(name) + "<br/>Mã sinh viên: " + safe_pdf_text(student_id) + "<br/><br/>" + safe_pdf_text(month), styles["CoverMeta"]))
            elif kind == "h1":
                story.append(Paragraph(safe_pdf_text(value), styles["ReportH1"]))
            elif kind == "h2":
                story.append(Paragraph(safe_pdf_text(value), styles["ReportH2"]))
            elif kind in ("p", "lead"):
                story.append(Paragraph(safe_pdf_text(value), styles["ReportLead" if kind == "lead" else "ReportBody"]))
            elif kind in ("bullets", "numbered"):
                for index, item in enumerate(value, 1):
                    marker = "•" if kind == "bullets" else f"{index}."
                    story.append(Paragraph(marker + "  " + safe_pdf_text(item), styles["ReportBullet"]))
            elif kind == "table":
                matrix = []
                for ri, row in enumerate(value):
                    style = styles["ReportCellHead"] if ri == 0 else styles["ReportCell"]
                    matrix.append([Paragraph(safe_pdf_text(cell), style) for cell in row])
                available = A4[0] - 38 * mm
                widths = [available / len(value[0])] * len(value[0])
                if len(widths) == 3:
                    widths = [available * .19, available * .35, available * .46]
                elif len(widths) == 2:
                    widths = [available * .23, available * .77]
                table = Table(matrix, colWidths=widths, repeatRows=1, hAlign="LEFT")
                table.setStyle(TableStyle([
                    ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#" + GREEN)),
                    ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                    ("GRID", (0, 0), (-1, -1), .45, colors.HexColor("#" + LINE)),
                    ("VALIGN", (0, 0), (-1, -1), "TOP"),
                    ("LEFTPADDING", (0, 0), (-1, -1), 6),
                    ("RIGHTPADDING", (0, 0), (-1, -1), 6),
                    ("TOPPADDING", (0, 0), (-1, -1), 6),
                    ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
                    ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#F5F7F2")]),
                ]))
                story.extend([table, Spacer(1, 7)])
            elif kind == "callout":
                box = Table([[Paragraph(safe_pdf_text(value), styles["ReportCallout"])]], colWidths=[A4[0] - 38 * mm])
                box.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#" + PALE)), ("BOX", (0, 0), (-1, -1), .6, colors.HexColor("#C7D7C9")), ("LEFTPADDING", (0, 0), (-1, -1), 9), ("RIGHTPADDING", (0, 0), (-1, -1), 9), ("TOPPADDING", (0, 0), (-1, -1), 8), ("BOTTOMPADDING", (0, 0), (-1, -1), 8)]))
                story.extend([Spacer(1, 4), box, Spacer(1, 7)])
            elif kind == "signature":
                story.extend([Spacer(1, 3), Paragraph(safe_pdf_text(value), styles["Signature"])])

    DOCS.mkdir(exist_ok=True)
    pdf = ReportDoc(str(PDF_PATH))
    pdf.build(story)


if __name__ == "__main__":
    DOCS.mkdir(exist_ok=True)
    make_docx()
    make_pdf()
    print(f"Created {DOCX_PATH}")
    print(f"Created {PDF_PATH}")
