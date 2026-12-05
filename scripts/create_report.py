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
        ("bullets", ["Cho khách tìm phòng còn trống theo từ khóa, khoảng giá và diện tích rồi gửi thông tin liên hệ.", "Cho chủ trọ quản lý nhiều dãy trọ, phòng, hợp đồng, hóa đơn và yêu cầu sửa chữa trong giao diện demo.", "Cho người thuê xem hợp đồng, chi tiết hóa đơn/biên lai và gửi yêu cầu sửa chữa.", "Lưu trạng thái của giao diện demo trong localStorage; API MongoDB nằm riêng trong server."]),
        ("h2", "Phạm vi phiên bản"),
        ("p", "Bản hiện tại là ứng dụng web chạy cục bộ, có dữ liệu mẫu và tài khoản demo. Phạm vi tập trung vào một quy trình nhà trọ nhỏ, không tích hợp thanh toán trực tuyến, ký hợp đồng điện tử hoặc dịch vụ lưu trữ ảnh bên ngoài."),
        ("callout", "Đề tài: Website giới thiệu phòng trọ và quản lý vận hành nhà trọ. Dữ liệu trong bản demo là dữ liệu minh họa."),
    ],
    [
        ("h1", "2. Người dùng và yêu cầu"),
        ("p", "Giao diện demo có ba vai trò minh họa. Dữ liệu giao diện được lưu trong localStorage của trình duyệt; tài khoản và phân vai trò phía client không thay thế cơ chế xác thực an toàn ở máy chủ."),
        ("table", [
            ["Vai trò", "Nhu cầu chính", "Chức năng"],
            ["Khách", "Tìm phòng và đặt lịch xem", "Chỉ xem phòng trống; lọc theo từ khóa, giá, diện tích; gửi thông tin liên hệ"],
            ["Người thuê", "Theo dõi thuê phòng", "Chọn hợp đồng đang thuê, xem chi tiết hóa đơn, in biên lai, gửi yêu cầu sửa chữa kèm ảnh"],
            ["Chủ trọ", "Quản lý vận hành", "Quản lý dãy/phòng/hợp đồng, lập hóa đơn hàng loạt, theo dõi doanh thu, công nợ và sửa chữa"],
        ]),
        ("h2", "Yêu cầu chức năng"),
        ("numbered", ["Chuyển giữa vai trò khách, chủ trọ và người thuê bằng tài khoản demo trong giao diện.", "Khách xem phòng trống, tìm/lọc danh sách và gửi yêu cầu thuê hoặc lịch hẹn xem phòng.", "Chủ trọ xem dashboard, quản lý dãy/phòng và cập nhật trạng thái phòng.", "Chủ trọ tạo/kết thúc hợp đồng để minh họa quan hệ phòng và người thuê.", "Chủ trọ nhập chỉ số điện nước, tạo hóa đơn và theo dõi trạng thái thanh toán.", "Người thuê xem hợp đồng, từng khoản hóa đơn, mở biên lai để in và gửi yêu cầu sửa chữa.", "Các thay đổi được lưu cục bộ trong localStorage của trình duyệt; không ghi sang MongoDB."]),
        ("h2", "Yêu cầu phi chức năng"),
        ("p", "Giao diện responsive, tiếng Việt và tiền tệ VND. Đây là bản demo phía client; đăng nhập và phân vai trò mang tính minh họa, dữ liệu lưu trong trình duyệt và không có bảo vệ phía máy chủ."),
    ],
    [
        ("h1", "3. Thiết kế hệ thống"),
        ("h2", "Kiến trúc mã nguồn"),
        ("table", [
            ["Lớp", "Công nghệ", "Trách nhiệm"],
            ["Giao diện", "React, Vite, Tailwind CSS, Lucide React", "Ba luồng vai trò; quản lý state và lưu dữ liệu demo bằng localStorage"],
            ["Máy chủ riêng", "Node.js, Express, JWT, Mongoose", "REST API và seed MongoDB trong thư mục server; hiện chưa nối với giao diện mới"],
            ["Cơ sở dữ liệu riêng", "MongoDB", "Dùng cho API server khi chạy độc lập; không nhận dữ liệu từ giao diện demo"],
        ]),
        ("callout", "Giao diện React  →  localStorage     |     REST API Express  →  MongoDB (hai luồng độc lập)"),
        ("h2", "Mô hình dữ liệu"),
        ("table", [
            ["Collection", "Trường và quan hệ trọng tâm"],
            ["User", "Tên, email duy nhất, số điện thoại, mật khẩu băm, vai trò"],
            ["Building / Room", "Tòa nhà thuộc chủ trọ; phòng thuộc tòa nhà, có mã, giá, diện tích, trạng thái"],
            ["Contract", "Liên kết phòng và người thuê; thời hạn, giá thuê lúc ký, tiền cọc, trạng thái"],
            ["Invoice", "Phòng, hợp đồng, người thuê, tháng, chỉ số và đơn giá điện/nước, tổng tiền, đã thu"],
            ["RepairRequest / Lead", "Yêu cầu sửa chữa của người thuê; lời nhắn và trạng thái chăm sóc khách"],
        ]),
        ("p", "Các nhóm dữ liệu trong giao diện liên kết bằng id để minh họa nghiệp vụ. Các ràng buộc Mongoose và API chỉ thuộc phần server riêng; giao diện mới chưa sử dụng các ràng buộc đó."),
    ],
    [
        ("h1", "4. Luồng nghiệp vụ"),
        ("h2", "Tìm và hỏi thuê phòng"),
        ("numbered", ["Khách xem các phòng trống, lọc danh sách và chọn phòng quan tâm.", "Khách nhập thông tin liên hệ và gửi yêu cầu thuê hoặc lịch xem.", "Giao diện thêm yêu cầu vào state và localStorage; chủ trọ xem/cập nhật yêu cầu trong cùng trình duyệt demo."]),
        ("h2", "Quản lý dãy trọ, phòng và hợp đồng"),
        ("numbered", ["Chủ trọ xem các dãy trọ và thông tin phòng trên giao diện.", "Chủ trọ tạo/cập nhật dãy và phòng, gồm giá, diện tích, mô tả và trạng thái.", "Chủ trọ lập hợp đồng gắn người thuê với phòng và thời hạn thuê.", "Khi kết thúc hợp đồng, giao diện cập nhật trạng thái hợp đồng/phòng trong dữ liệu cục bộ."]),
        ("h2", "Lập hóa đơn điện nước"),
        ("numbered", ["Chủ trọ chọn tháng và nhập chỉ số điện/nước trên giao diện.", "Giao diện tính các khoản minh họa từ dữ liệu và hiển thị hóa đơn.", "Chủ trọ cập nhật trạng thái thanh toán; người thuê mở chi tiết hóa đơn và biên lai.", "Các thao tác demo được lưu trong localStorage; chưa có kiểm tra server hoặc ghi MongoDB từ giao diện."]),
        ("h2", "Yêu cầu sửa chữa"),
        ("p", "Người thuê mô tả sự cố và có thể chọn ảnh mẫu minh họa. Chủ trọ xem yêu cầu và cập nhật trạng thái trong giao diện. Đây là dữ liệu localStorage, không phải tệp ảnh tải lên server."),
    ],
    [
        ("h1", "5. Triển khai và bảo vệ dữ liệu"),
        ("h2", "Các khu vực giao diện"),
        ("bullets", ["Khách: xem phòng trống, tìm/lọc và gửi yêu cầu thuê hoặc lịch xem.", "Chủ trọ: xem dashboard; quản lý dãy, phòng, hợp đồng, điện nước, hóa đơn, yêu cầu liên hệ và sửa chữa.", "Người thuê: xem hợp đồng, hóa đơn/biên lai và gửi yêu cầu sửa chữa.", "Giao diện responsive, có chế độ sáng/tối và thông báo trạng thái trên client."]),
        ("h2", "Tổ chức mã nguồn"),
        ("table", [
            ["Thư mục", "Nội dung"],
            ["client/src/App.jsx", "Giao diện, state React, dữ liệu mẫu và lưu localStorage"],
            ["client/src/main.jsx", "Điểm khởi chạy React/Vite"],
            ["server/models", "Schema Mongoose cho API độc lập"],
            ["server/routes/api.js", "REST API và luồng nghiệp vụ"],
            ["server/middleware", "Xác thực, phân quyền và tải ảnh"],
        ]),
        ("h2", "Bảo vệ dữ liệu"),
        ("bullets", ["Tài khoản giao diện và token minh họa được xử lý tại client; không xem đây là cơ chế xác thực an toàn.", "API server riêng có middleware và xác thực JWT/bcrypt, nhưng chưa được giao diện mới gọi.", "Dữ liệu giao diện lưu trong localStorage của từng trình duyệt.", "Tệp bí mật `.env`, gói cài đặt và ảnh tải lên được loại khỏi Git."]),
        ("callout", "Trước khi triển khai thật cần tích hợp client với API, rà soát phân quyền, thay secret, cấu hình HTTPS/CORS và sao lưu dữ liệu."),
    ],
    [
        ("h1", "6. Cài đặt và tài khoản minh họa"),
        ("h2", "Môi trường cần có"),
        ("bullets", ["Windows, Node.js 20.19 trở lên (hoặc 22.12 trở lên) và npm.", "MongoDB Community chỉ cần nếu muốn chạy API server riêng.", "Mã nguồn gồm client React và server Express trong cùng repo." ]),
        ("h2", "Khởi chạy"),
        ("numbered", ["Tại thư mục client, chạy `npm install` và `npm run dev`.", "Mở URL Vite hiển thị trong terminal, mặc định http://127.0.0.1:5174.", "Không cần MongoDB để demo giao diện.", "Nếu cần chạy server riêng: cài MongoDB, vào server, cài dependencies, sao chép `.env.example` thành `.env`, chạy `npm run seed` và `npm run dev`."]),
        ("table", [
            ["Vai trò", "Tài khoản demo", "Mật khẩu"],
            ["Khách tìm phòng", "Không cần đăng nhập", "Không áp dụng"],
            ["Chủ trọ (giao diện)", "chutro@anbinh.vn", "123456"],
            ["Người thuê P.202 (giao diện)", "duc@ptit.edu.vn", "123456"],
            ["Người thuê P.102 (giao diện)", "nam@gmail.com", "123456"],
            ["Chủ trọ (API seed)", "chutro@demo.local", "Demo@12345"],
            ["Người thuê (API seed)", "nguoithue1@demo.local / nguoithue2@demo.local", "Demo@12345"],
        ]),
        ("p", "Tài khoản bảng trên dùng để demo client. Script seed tạo bộ tài khoản riêng cho API, không đăng nhập vào giao diện mới. Dữ liệu demo không dùng cho người dùng thật."),
        ("h2", "Tài liệu trình diễn"),
        ("p", "Kịch bản thao tác 5-10 phút, lời dẫn và checklist nằm trong docs/. Video demo đã quay có thời lượng khoảng 6 phút 37 giây và được lưu riêng với ZIP mã nguồn."),
    ],
    [
        ("h1", "7. Đối chiếu yêu cầu kỹ thuật"),
        ("p", "Bảng dưới đây đối chiếu các luồng giao diện và phần server có trong repo; các luồng này hiện chưa được tích hợp với nhau."),
        ("table", [
            ["Tiêu chí", "Phần đáp ứng trong dự án"],
            ["Ba luồng vai trò", "Được minh họa trong frontend React; tài khoản demo được xử lý tại client."],
            ["Tra cứu và đặt lịch", "Tìm/lọc phòng và lưu yêu cầu trong state/localStorage của giao diện."],
            ["Dãy trọ, phòng, hợp đồng", "Có màn hình thao tác trên dữ liệu demo cục bộ."],
            ["Hóa đơn và sửa chữa", "Có luồng minh họa tạo/xem hóa đơn, trạng thái thanh toán và yêu cầu sửa chữa."],
            ["REST API/MongoDB", "Có mã nguồn server và seed riêng; chưa được frontend mới sử dụng."],
            ["Triển khai", "Chạy cục bộ; chưa có URL hosting hoặc MongoDB Atlas."],
        ]),
        ("p", "Đường dẫn mã nguồn đối chiếu: client/src/App.jsx, client/src/main.jsx, server/routes/api.js, server/models/index.js và server/seed.js."),
    ],
    [
        ("h1", "8. Đánh giá và hướng phát triển"),
        ("h2", "Kịch bản nghiệm thu đề xuất"),
        ("table", [
            ["Mã", "Thao tác cần kiểm tra", "Kết quả mong đợi"],
            ["AT-01", "Khách lọc phòng và gửi lịch xem", "Giao diện thêm yêu cầu vào dữ liệu cục bộ"],
            ["AT-02", "Chuyển qua ba vai trò demo", "Giao diện đổi vùng hiển thị theo vai trò client"],
            ["AT-03", "Chủ trọ thao tác phòng và hợp đồng", "State giao diện được cập nhật và lưu localStorage"],
            ["AT-04", "Nhập chỉ số và xem hóa đơn", "Giao diện tính/hiển thị hóa đơn mẫu trong trình duyệt"],
            ["AT-05", "Người thuê gửi yêu cầu sửa chữa", "Yêu cầu xuất hiện trong dữ liệu demo cục bộ"],
        ]),
        ("p", "Các dòng trên là kịch bản nghiệm thu thủ công đề xuất; báo cáo không ghi nhận kết quả kiểm thử tự động hoặc kết quả tích hợp server."),
        ("h2", "Giới hạn và hướng phát triển"),
        ("bullets", ["Bản hiện tại chạy cục bộ, chưa triển khai hosting hoặc tên miền.", "Có thể bổ sung thanh toán trực tuyến, hợp đồng điện tử và thông báo email.", "Có thể chuyển ảnh sang object storage, bổ sung sao lưu, nhật ký hoạt động và giới hạn tần suất API."]),
        ("h2", "Kết luận"),
        ("p", "Đồ án có giao diện React minh họa các luồng tìm phòng, quản lý hợp đồng, hóa đơn và sửa chữa với dữ liệu localStorage. Repo cũng giữ phần REST API Express/MongoDB riêng; bước phát triển tiếp theo là kết nối frontend với API, đồng bộ xác thực và dữ liệu, sau đó triển khai trực tuyến."),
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
