import { apiFetch } from '../../api/client';
import { useFetch } from '../../hooks/useFetch';
import { formatVND } from '../../api/client';
import Loading from '../../components/common/Loading';
import InvoiceTable from '../../components/common/InvoiceTable';
import StatCard from '../../components/common/StatCard';
import BulkUtilityForm from '../../components/landlord/BulkUtilityForm';

export default function LandlordInvoicesPage() {
  const invoices = useFetch('/invoices');
  const rooms = useFetch('/rooms?limit=100');
  if (invoices.loading || rooms.loading) return <Loading />;
  const list = invoices.data || [];
  const open = list.filter((invoice) => !invoice.paid);
  const collected = list.filter((invoice) => invoice.paid).reduce((sum, invoice) => sum + invoice.total, 0);
  async function markPaid(id) { await apiFetch(`/invoices/${id}/paid`, { method: 'PATCH' }); invoices.refetch(); }
  return <div className="dashboard-page"><div className="page-title"><div><div className="eyebrow">CHỦ TRỌ / HÓA ĐƠN</div><h1>Tiền bạc minh bạch.</h1><p className="muted">Chỉ số mới được kiểm tra trên server trước khi lập hóa đơn.</p></div></div><div className="stats-grid stats-grid-compact"><StatCard label="Hóa đơn đã lập" value={list.length} note="Tất cả các tháng" icon="▤" /><StatCard label="Cần thu" value={open.length} note={formatVND(open.reduce((sum, invoice) => sum + invoice.total, 0))} icon="◷" /><StatCard label="Đã thu" value={formatVND(collected)} note="Đánh dấu sau khi nhận tiền" icon="✓" /></div><BulkUtilityForm rooms={rooms.data?.items || []} onCreated={() => invoices.refetch()} /><div className="card table-card"><div className="section-heading compact"><div><div className="eyebrow">LỊCH SỬ HÓA ĐƠN</div><h2>Hóa đơn theo phòng</h2></div></div><InvoiceTable invoices={list} onPaid={markPaid} /></div></div>;
}
