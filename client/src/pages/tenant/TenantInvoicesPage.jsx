import { useFetch } from '../../hooks/useFetch';
import Loading from '../../components/common/Loading';
import Notice from '../../components/common/Notice';
import InvoiceTable from '../../components/common/InvoiceTable';

export default function TenantInvoicesPage() {
  const { data, loading, error } = useFetch('/invoices');
  if (loading) return <Loading />;
  return <div className="dashboard-page"><div className="page-title"><div><div className="eyebrow">NGƯỜI THUÊ / HÓA ĐƠN</div><h1>Mọi khoản đều rõ.</h1><p className="muted">Hóa đơn chỉ hiển thị cho phòng thuộc hợp đồng của bạn.</p></div></div><Notice tone="error">{error}</Notice><div className="card table-card"><InvoiceTable invoices={data || []} /></div></div>;
}
