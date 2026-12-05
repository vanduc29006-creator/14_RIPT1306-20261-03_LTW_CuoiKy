import { useState } from 'react';
import { apiFetch } from '../../api/client';
import Notice from './Notice';

export default function LeadForm({ roomId }) {
  const [values, setValues] = useState({ name: '', phone: '', email: '', message: '' });
  const [notice, setNotice] = useState(null);
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault(); setBusy(true); setNotice(null);
    try {
      const result = await apiFetch('/leads', { method: 'POST', body: JSON.stringify({ ...values, roomId }) });
      setNotice({ tone: 'success', text: result.message }); setValues({ name: '', phone: '', email: '', message: '' });
    } catch (error) { setNotice({ tone: 'error', text: error.message }); }
    finally { setBusy(false); }
  }
  return <form className="form-stack" onSubmit={submit}><Notice tone={notice?.tone}>{notice?.text}</Notice><label>Họ tên<input required className="input" value={values.name} onChange={(e) => setValues({ ...values, name: e.target.value })} /></label><label>Số điện thoại<input required className="input" value={values.phone} onChange={(e) => setValues({ ...values, phone: e.target.value })} /></label><label>Email (không bắt buộc)<input type="email" className="input" value={values.email} onChange={(e) => setValues({ ...values, email: e.target.value })} /></label><label>Lời nhắn<textarea className="textarea" rows="3" value={values.message} onChange={(e) => setValues({ ...values, message: e.target.value })} /></label><button className="btn btn-primary" disabled={busy}>{busy ? 'Đang gửi…' : 'Đăng ký xem phòng'}</button></form>;
}
