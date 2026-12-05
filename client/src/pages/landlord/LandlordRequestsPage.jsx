import { useFetch } from '../../hooks/useFetch';
import { apiFetch } from '../../api/client';
import Loading from '../../components/common/Loading';
import Notice from '../../components/common/Notice';
import RequestList from '../../components/common/RequestList';
import StatusBadge from '../../components/common/StatusBadge';

export default function LandlordRequestsPage() {
  const repairs = useFetch('/repairs');
  const leads = useFetch('/leads');
  if (repairs.loading || leads.loading) return <Loading />;
  async function updateRepair(id, status) { await apiFetch(`/repairs/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }); repairs.refetch(); }
  async function updateLead(id, status) { await apiFetch(`/leads/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }); leads.refetch(); }
  return <div className="dashboard-page"><div className="page-title"><div><div className="eyebrow">CHỦ TRỌ / HỖ TRỢ</div><h1>Lắng nghe và phản hồi.</h1><p className="muted">Theo dõi yêu cầu sửa chữa và khách đang quan tâm phòng.</p></div></div><Notice tone="error">{repairs.error || leads.error}</Notice><div className="dashboard-grid"><section className="card stack-md"><div className="section-heading compact"><div><div className="eyebrow">NGƯỜI THUÊ</div><h2>Yêu cầu sửa chữa</h2></div><span className="count-pill">{repairs.data?.length || 0}</span></div><RequestList items={repairs.data || []} onStatus={updateRepair} /></section><section className="card stack-md"><div className="section-heading compact"><div><div className="eyebrow">KHÁCH XEM PHÒNG</div><h2>Lời nhắn mới</h2></div><span className="count-pill">{leads.data?.length || 0}</span></div>{(leads.data || []).length ? <div className="request-list">{leads.data.map((lead) => <article className="request-card" key={lead._id}><div className="request-card-head"><div><div className="eyebrow">{lead.room?.code} · {lead.name}</div><small className="muted">{lead.phone}{lead.email ? ` · ${lead.email}` : ''}</small></div><StatusBadge status={lead.status} /></div>{lead.message && <p>{lead.message}</p>}{lead.status === 'new' && <button className="btn btn-outline btn-sm" onClick={() => updateLead(lead._id, 'contacted')}>Đã liên hệ</button>}{lead.status === 'contacted' && <button className="btn btn-outline btn-sm" onClick={() => updateLead(lead._id, 'closed')}>Đóng yêu cầu</button>}</article>)}</div> : <div className="empty-state">Chưa có khách để lại lời nhắn.</div>}</section></div></div>;
}
