import { useState } from 'react';
import { apiFetch, formatVND } from '../../api/client';
import { useFetch } from '../../hooks/useFetch';
import Loading from '../../components/common/Loading';
import Notice from '../../components/common/Notice';
import StatusBadge from '../../components/common/StatusBadge';

export default function LandlordContractsPage() {
  const contracts = useFetch('/contracts');
  const rooms = useFetch('/rooms?limit=100');
  const tenants = useFetch('/users/tenants');
  const [form, setForm] = useState({ room: '', tenant: '', startDate: '', endDate: '', deposit: '' });
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  if (contracts.loading || rooms.loading || tenants.loading) return <Loading />;
  const roomItems = (rooms.data?.items || []).filter((room) => room.status === 'vacant');
  async function create(event) {
    event.preventDefault(); setBusy(true); setMessage('');
    try { await apiFetch('/contracts', { method: 'POST', body: JSON.stringify({ ...form, room: form.room || roomItems[0]?._id, tenant: form.tenant || tenants.data?.[0]?._id, deposit: Number(form.deposit) }) }); setMessage('Đã tạo hợp đồng và cập nhật trạng thái phòng.'); setForm({ room: '', tenant: '', startDate: '', endDate: '', deposit: '' }); contracts.refetch(); rooms.refetch(); }
    catch (error) { setMessage(error.message); }
    finally { setBusy(false); }
  }
  async function terminate(id) {
    try { await apiFetch(`/contracts/${id}/terminate`, { method: 'PATCH' }); setMessage('Đã kết thúc hợp đồng.'); contracts.refetch(); rooms.refetch(); }
    catch (error) { setMessage(error.message); }
  }
  return <div className="dashboard-page"><div className="page-title"><div><div className="eyebrow">CHỦ TRỌ / HỢP ĐỒNG</div><h1>Thỏa thuận rõ ràng.</h1><p className="muted">Mỗi phòng chỉ có một hợp đồng hiệu lực tại một thời điểm.</p></div></div><Notice tone={message.startsWith('Đã') ? 'success' : 'error'}>{message}</Notice><form className="card add-room-form" onSubmit={create}><div className="eyebrow">TẠO HỢP ĐỒNG</div><div className="form-grid"><label>Phòng<select required className="select" value={form.room || roomItems[0]?._id || ''} onChange={(e) => setForm({ ...form, room: e.target.value })}>{roomItems.map((room) => <option key={room._id} value={room._id}>{room.code} · {formatVND(room.price)}</option>)}</select></label><label>Người thuê<select required className="select" value={form.tenant || tenants.data?.[0]?._id || ''} onChange={(e) => setForm({ ...form, tenant: e.target.value })}>{(tenants.data || []).map((tenant) => <option key={tenant._id} value={tenant._id}>{tenant.name} · {tenant.email}</option>)}</select></label><label>Ngày bắt đầu<input required type="date" className="input" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} /></label><label>Ngày kết thúc<input required type="date" className="input" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} /></label><label>Tiền cọc (VND)<input required min="0" type="number" className="input" value={form.deposit} onChange={(e) => setForm({ ...form, deposit: e.target.value })} /></label></div><button className="btn btn-primary" disabled={busy || !roomItems.length || !tenants.data?.length}>{busy ? 'Đang lưu…' : 'Tạo hợp đồng'}</button>{!roomItems.length && <small className="muted">Cần ít nhất một phòng đang trống.</small>}</form><div className="card table-card"><div className="section-heading compact"><div><div className="eyebrow">HỢP ĐỒNG</div><h2>{contracts.data?.length || 0} hợp đồng</h2></div></div><div className="table-wrap"><table><thead><tr><th>Phòng</th><th>Người thuê</th><th>Thời hạn</th><th>Tiền cọc</th><th>Trạng thái</th><th /></tr></thead><tbody>{(contracts.data || []).map((contract) => <tr key={contract._id}><td><strong>{contract.room?.code || '—'}</strong></td><td>{contract.tenant?.name}</td><td>{new Date(contract.startDate).toLocaleDateString('vi-VN')} — {new Date(contract.endDate).toLocaleDateString('vi-VN')}</td><td>{formatVND(contract.deposit)}</td><td><StatusBadge status={contract.status} /></td><td>{contract.status === 'active' && <button className="btn btn-outline btn-sm" onClick={() => terminate(contract._id)}>Kết thúc</button>}</td></tr>)}</tbody></table></div></div></div>;
}
