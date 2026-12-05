import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Notice from '../components/common/Notice';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError('');
    try { await register(form); navigate('/tenant', { replace: true }); }
    catch (requestError) { setError(requestError.message); }
    finally { setBusy(false); }
  }
  return <div className="auth-page"><div className="auth-story"><div className="eyebrow">TẠO TÀI KHOẢN</div><h1>Một nơi ở<br /><em>đúng nhịp.</em></h1><p>Đăng ký làm người thuê để nhận hóa đơn và gửi yêu cầu hỗ trợ.</p><span className="auth-mark">AB</span></div><form className="auth-card" onSubmit={submit}><div className="eyebrow">THÀNH VIÊN MỚI</div><h2>Tạo tài khoản</h2><Notice tone="error">{error}</Notice><label>Họ tên<input required className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label><label>Email<input required type="email" className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label><label>Số điện thoại<input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label><label>Mật khẩu<input required minLength="8" type="password" className="input" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /><small className="muted">Tối thiểu 8 ký tự.</small></label><button className="btn btn-primary btn-wide" disabled={busy}>{busy ? 'Đang tạo tài khoản…' : 'Tạo tài khoản'} <span>↗</span></button><p className="auth-foot">Đã có tài khoản? <Link to="/login">Đăng nhập</Link></p></form></div>;
}
