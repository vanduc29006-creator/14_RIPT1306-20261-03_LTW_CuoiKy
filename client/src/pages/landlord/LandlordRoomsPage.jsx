import { useState } from 'react';
import { apiFetch } from '../../api/client';
import { useFetch } from '../../hooks/useFetch';
import { formatVND } from '../../api/client';
import Loading from '../../components/common/Loading';
import Notice from '../../components/common/Notice';
import StatusBadge from '../../components/common/StatusBadge';

export default function LandlordRoomsPage() {
  const rooms = useFetch('/rooms?limit=100');
  const buildings = useFetch('/buildings');
  const tenants = useFetch('/users/tenants');
  const [form, setForm] = useState({ building: '', code: '', price: '', area: '', description: '' });
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  if (rooms.loading || buildings.loading) return <Loading />;
  const buildingItems = buildings.data || [];
  const activeBuilding = form.building || buildingItems[0]?._id || '';
  async function addRoom(event) {
    event.preventDefault(); setBusy(true); setMessage('');
    try { await apiFetch('/rooms', { method: 'POST', body: JSON.stringify({ ...form, building: activeBuilding, price: Number(form.price), area: Number(form.area) }) }); setForm({ building: '', code: '', price: '', area: '', description: '' }); setMessage('Đã thêm phòng.'); rooms.refetch(); }
    catch (error) { setMessage(error.message); }
    finally { setBusy(false); }
  }
  async function changeStatus(room, status) {
    try { await apiFetch(`/rooms/${room._id}`, { method: 'PUT', body: JSON.stringify({ status }) }); rooms.refetch(); }
    catch (error) { setMessage(error.message); }
  }
  async function remove(room) {
    if (!window.confirm(`Xóa phòng ${room.code}?`)) return;
    try { await apiFetch(`/rooms/${room._id}`, { method: 'DELETE' }); rooms.refetch(); }
    catch (error) { setMessage(error.message); }
  }
  return <div className="dashboard-page"><div className="page-title"><div><div className="eyebrow">CHỦ TRỌ / DANH SÁCH PHÒNG</div><h1>Dãy trọ & phòng.</h1><p className="muted">Thêm phòng mới, cập nhật trạng thái và quản lý diện tích.</p></div></div><Notice tone={message.startsWith('Đã') ? 'success' : 'error'}>{message}</Notice><form className="card add-room-form" onSubmit={addRoom}><div className="eyebrow">THÊM PHÒNG MỚI</div><div className="form-grid"><label>Dãy trọ<select className="select" value={activeBuilding} onChange={(e) => setForm({ ...form, building: e.target.value })}>{buildingItems.map((building) => <option key={building._id} value={building._id}>{building.name}</option>)}</select></label><label>Mã phòng<input required className="input" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="Ví dụ: P401" /></label><label>Giá mỗi tháng (VND)<input required min="0" type="number" className="input" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></label><label>Diện tích (m²)<input required min="1" type="number" className="input" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} /></label><label className="form-span">Mô tả<textarea className="textarea" rows="2" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label></div><button className="btn btn-primary" disabled={busy || !buildingItems.length}>{busy ? 'Đang lưu…' : 'Thêm phòng'}</button></form><div className="card table-card"><div className="section-heading compact"><div><div className="eyebrow">DANH SÁCH</div><h2>{rooms.data?.total || 0} phòng</h2></div></div><div className="table-wrap"><table><thead><tr><th>Mã phòng</th><th>Dãy trọ</th><th>Diện tích</th><th>Giá/tháng</th><th>Trạng thái</th><th>Thao tác</th></tr></thead><tbody>{(rooms.data?.items || []).map((room) => <tr key={room._id}><td><strong>{room.code}</strong></td><td>{room.building?.name}</td><td>{room.area} m²</td><td>{formatVND(room.price)}</td><td><select aria-label={`Trạng thái ${room.code}`} className="select select-compact" value={room.status} onChange={(e) => changeStatus(room, e.target.value)}><option value="vacant">Trống</option><option value="occupied">Đang thuê</option><option value="maintenance">Đang sửa</option></select> <StatusBadge status={room.status} /></td><td><button className="btn btn-danger-soft btn-sm" onClick={() => remove(room)}>Xóa</button></td></tr>)}</tbody></table></div></div></div>;
}
