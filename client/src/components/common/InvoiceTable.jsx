import { formatMonth, formatVND } from '../../api/client';
import StatusBadge from './StatusBadge';

export default function InvoiceTable({ invoices = [], onPaid }) {
  if (!invoices.length) return <div className="empty-state">Chưa có hóa đơn trong danh sách.</div>;
  return <div className="table-wrap"><table><thead><tr><th>Tháng</th><th>Phòng</th><th>Người thuê</th><th>Tiền phải thu</th><th>Trạng thái</th><th /></tr></thead><tbody>{invoices.map((invoice) => <tr key={invoice._id}><td>{formatMonth(invoice.month)}</td><td>{invoice.room?.code || '—'}</td><td>{invoice.tenant?.name || 'Bạn'}</td><td className="table-price">{formatVND(invoice.total)}</td><td><StatusBadge status={invoice.paid ? 'paid' : 'unpaid'} /></td><td>{onPaid && !invoice.paid && <button className="btn btn-outline btn-sm" onClick={() => onPaid(invoice._id)}>Đánh dấu đã thu</button>}</td></tr>)}</tbody></table></div>;
}
