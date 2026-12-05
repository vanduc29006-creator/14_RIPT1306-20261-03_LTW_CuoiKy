import { useState } from 'react';
import { apiFetch } from '../../api/client';
import Notice from '../common/Notice';

export default function RepairForm({ rooms, onCreated }) {
  const [roomId, setRoomId] = useState(rooms[0]?._id || '');
  const [description, setDescription] = useState('');
  const [images, setImages] = useState([]);
  const [notice, setNotice] = useState(null);
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault(); setBusy(true); setNotice(null);
    const body = new FormData(); body.append('roomId', roomId); body.append('description', description); images.forEach((file) => body.append('images', file));
    try { await apiFetch('/repairs', { method: 'POST', body }); setNotice({ tone: 'success', text: 'Đã gửi yêu cầu sửa chữa.' }); setDescription(''); setImages([]); onCreated?.(); }
    catch (error) { setNotice({ tone: 'error', text: error.message }); }
    finally { setBusy(false); }
  }
  return <form className="card form-stack" onSubmit={submit}><div><div className="eyebrow">HỖ TRỢ NGƯỜI THUÊ</div><h2>Gửi yêu cầu sửa chữa</h2></div><Notice tone={notice?.tone}>{notice?.text}</Notice><label>Phòng<select className="select" required value={roomId} onChange={(e) => setRoomId(e.target.value)}>{rooms.map((room) => <option key={room._id} value={room._id}>{room.code}</option>)}</select></label><label>Mô tả sự cố<textarea className="textarea" required minLength="8" maxLength="2000" rows="4" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Ví dụ: vòi nước trong nhà tắm bị rò…" /></label><label>Ảnh minh họa<input className="input" type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(e) => setImages(Array.from(e.target.files || []).slice(0, 5))} /><small className="muted">Tối đa 5 ảnh, mỗi ảnh 5 MB; JPG, PNG hoặc WEBP.</small></label><button className="btn btn-primary" disabled={busy || !rooms.length}>{busy ? 'Đang gửi…' : 'Gửi yêu cầu'}</button></form>;
}
