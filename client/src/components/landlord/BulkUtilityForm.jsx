import { useEffect, useState } from 'react';
import { apiFetch, formatVND } from '../../api/client';
import Notice from '../common/Notice';

const currentMonth = () => new Date().toISOString().slice(0, 7);
export default function BulkUtilityForm({ rooms, onCreated }) {
  const [month, setMonth] = useState(currentMonth());
  const [rows, setRows] = useState([]);
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => setRows(rooms.filter((room) => room.status === 'occupied').map((room) => ({ roomId: room._id, code: room.code, newElectric: '', newWater: '' }))), [rooms]);
  function change(roomId, field, value) { setRows((old) => old.map((row) => row.roomId === roomId ? { ...row, [field]: value } : row)); }
  async function submit(event) {
    event.preventDefault(); setBusy(true); setErrors({}); setNotice('');
    const payload = rows.filter((row) => row.newElectric !== '' || row.newWater !== '').map(({ roomId, newElectric, newWater }) => ({ roomId, newElectric: Number(newElectric), newWater: Number(newWater) }));
    try {
      const result = await apiFetch('/invoices/bulk', { method: 'POST', body: JSON.stringify({ month, rows: payload }) });
      setErrors(result.rowErrors || {}); setNotice(result.message); if (result.created?.length) onCreated?.();
    } catch (error) { setNotice(error.message); }
    finally { setBusy(false); }
  }
  return <form onSubmit={submit} className="card stack-md"><div className="form-row"><div><div className="eyebrow">HÓA ĐƠN ĐIỆN NƯỚC</div><h2>Nhập chỉ số theo phòng</h2></div><label>Tháng<input className="input" type="month" required value={month} onChange={(e) => setMonth(e.target.value)} /></label></div><Notice tone={Object.keys(errors).length ? 'warning' : 'success'}>{notice}</Notice>{rows.length ? <div className="table-wrap"><table><thead><tr><th>Phòng</th><th>Chỉ số điện mới</th><th>Chỉ số nước mới</th><th>Lỗi cần sửa</th></tr></thead><tbody>{rows.map((row) => <tr key={row.roomId} className={errors[row.roomId] ? 'row-error' : ''}><td><strong>{row.code}</strong></td><td><input className="input input-table" type="number" min="0" value={row.newElectric} onChange={(e) => change(row.roomId, 'newElectric', e.target.value)} placeholder="kWh" /></td><td><input className="input input-table" type="number" min="0" value={row.newWater} onChange={(e) => change(row.roomId, 'newWater', e.target.value)} placeholder="m³" /></td><td className="error-cell">{errors[row.roomId] || '—'}</td></tr>)}</tbody></table></div> : <div className="empty-state">Chưa có phòng đang thuê để lập hóa đơn.</div>}<div className="form-row"><span className="muted">Server tự lấy chỉ số cũ, đơn giá và tính tổng tiền.</span><button disabled={busy || !rows.length} className="btn btn-primary">{busy ? 'Đang lập hóa đơn…' : 'Tạo hóa đơn hợp lệ'}</button></div></form>;
}
