import { useFetch } from '../../hooks/useFetch';
import Loading from '../../components/common/Loading';
import Notice from '../../components/common/Notice';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import { formatMonth, formatVND } from '../../api/client';

export default function TenantOverviewPage() {
  const contracts = useFetch('/contracts');
  const invoices = useFetch('/invoices');
  const repairs = useFetch('/repairs');
  if (contracts.loading || invoices.loading || repairs.loading) return <Loading />;
  const active = (contracts.data || []).find((contract) => contract.status === 'active');
  const openInvoices = (invoices.data || []).filter((invoice) => !invoice.paid);
  return <div className="dashboard-page"><div className="page-title"><div><div className="eyebrow">NGƯỜI THUÊ / TỔNG QUAN</div><h1>Chào bạn về nhà.</h1><p className="muted">Các thông tin về căn phòng và khoản cần thanh toán.</p></div></div><Notice tone="error">{contracts.error || invoices.error || repairs.error}</Notice><div className="stats-grid"><StatCard label="Hợp đồng hiện tại" value={active?.room?.code || 'Chưa có'} note={active?.room?.building?.name || 'Liên hệ chủ trọ để được hỗ trợ'} icon="⌂" /><StatCard label="Hóa đơn cần thanh toán" value={openInvoices.length} note={formatVND(openInvoices.reduce((sum, invoice) => sum + invoice.total, 0))} icon="◷" /><StatCard label="Yêu cầu sửa chữa" value={repairs.data?.length || 0} note="Theo dõi tiến độ tại mục hỗ trợ" icon="↗" /></div><section className="card tenant-room-card"><div><div className="eyebrow">HỢP ĐỒNG HIỆU LỰC</div><h2>{active?.room?.building?.name || 'Thông tin thuê phòng'}</h2><p className="muted">{active?.room?.building?.address || 'Chưa có địa chỉ'}</p><div className="tenant-room-meta"><span>Phòng <b>{active?.room?.code || '—'}</b></span><span>Giá <b>{formatVND(active?.room?.price)}</b></span><span>Thời hạn <b>{active ? `${new Date(active.startDate).toLocaleDateString('vi-VN')} — ${new Date(active.endDate).toLocaleDateString('vi-VN')}` : '—'}</b></span></div></div><div className="tenant-room-art">{active?.room?.code?.slice(-3) || 'AB'}</div></section><section className="card table-card"><div className="section-heading compact"><div><div className="eyebrow">GẦN ĐÂY</div><h2>Hóa đơn mới nhất</h2></div></div>{(invoices.data || []).slice(0, 4).length ? <div className="table-wrap"><table><thead><tr><th>Tháng</th><th>Phòng</th><th>Tổng tiền</th><th>Trạng thái</th></tr></thead><tbody>{(invoices.data || []).slice(0, 4).map((invoice) => <tr key={invoice._id}><td>{formatMonth(invoice.month)}</td><td>{invoice.room?.code}</td><td>{formatVND(invoice.total)}</td><td><StatusBadge status={invoice.paid ? 'paid' : 'unpaid'} /></td></tr>)}</tbody></table></div> : <div className="empty-state">Chưa có hóa đơn.</div>}</section></div>;
}
