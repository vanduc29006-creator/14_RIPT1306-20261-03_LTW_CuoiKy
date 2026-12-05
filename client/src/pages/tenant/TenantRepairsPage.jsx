import { useFetch } from '../../hooks/useFetch';
import Loading from '../../components/common/Loading';
import Notice from '../../components/common/Notice';
import RequestList from '../../components/common/RequestList';
import RepairForm from '../../components/tenant/RepairForm';

export default function TenantRepairsPage() {
  const contracts = useFetch('/contracts');
  const repairs = useFetch('/repairs');
  if (contracts.loading || repairs.loading) return <Loading />;
  const rooms = (contracts.data || []).filter((contract) => contract.status === 'active').map((contract) => contract.room).filter(Boolean);
  return <div className="dashboard-page"><div className="page-title"><div><div className="eyebrow">NGƯỜI THUÊ / HỖ TRỢ</div><h1>Cần giúp một tay?</h1><p className="muted">Mô tả sự cố và đính kèm ảnh để chủ trọ xử lý.</p></div></div><Notice tone="error">{contracts.error || repairs.error}</Notice><div className="dashboard-grid tenant-support-grid"><RepairForm rooms={rooms} onCreated={() => repairs.refetch()} /><section className="card stack-md"><div className="eyebrow">TIẾN ĐỘ</div><h2>Yêu cầu của bạn</h2><RequestList items={repairs.data || []} /></section></div></div>;
}
