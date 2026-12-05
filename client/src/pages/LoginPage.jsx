import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Notice from '../components/common/Notice';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError('');
    try { const user = await login(email, password); navigate(location.state?.from || (user.role === 'landlord' ? '/landlord' : '/tenant'), { replace: true }); }
    catch (requestError) { setError(requestError.message); }
    finally { setBusy(false); }
  }
  function demo(account) { setEmail(account); setPassword('Demo@12345'); }
  return <div className="auth-page"><div className="auth-story"><div className="eyebrow">AN BÌNH · CỔNG THÀNH VIÊN</div><h1>Quản lý gọn.<br /><em>Ở yên tâm.</em></h1><p>Hợp đồng, hóa đơn và trao đổi sửa chữa luôn ở đúng chỗ.</p><span className="auth-mark">AB</span></div><form className="auth-card" onSubmit={submit}><div className="eyebrow">CHÀO MỪNG TRỞ LẠI</div><h2>Đăng nhập</h2><p className="muted">Dùng tài khoản demo để xem nhanh hai vai trò.</p><Notice tone="error">{error}</Notice><label>Email<input className="input" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} /></label><label>Mật khẩu<input className="input" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} /></label><button className="btn btn-primary btn-wide" disabled={busy}>{busy ? 'Đang đăng nhập…' : 'Đăng nhập'} <span>↗</span></button><div className="demo-box"><span className="eyebrow">TÀI KHOẢN DEMO</span><button type="button" onClick={() => demo('chutro@demo.local')}>Chủ trọ <span>chutro@demo.local</span></button><button type="button" onClick={() => demo('nguoithue1@demo.local')}>Người thuê <span>nguoithue1@demo.local</span></button><small>Mật khẩu cho cả hai: Demo@12345</small></div><p className="auth-foot">Chưa có tài khoản người thuê? <Link to="/register">Đăng ký</Link></p></form></div>;
}
