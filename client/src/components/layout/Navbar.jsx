import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  function leave() { logout(); navigate('/'); }
  return <header className="site-header"><div className="nav-shell"><NavLink to="/" className="brand"><span className="brand-mark">A</span><span>An Bình<small>NHÀ TRỌ THÂN THIỆN</small></span></NavLink><nav className="nav-links"><NavLink to="/" end>Phòng trọ</NavLink>{user?.role === 'landlord' && <NavLink to="/landlord">Quản lý</NavLink>}{user?.role === 'tenant' && <NavLink to="/tenant">Của tôi</NavLink>}<button className="theme-toggle" onClick={toggleTheme} aria-label="Đổi giao diện">{theme === 'light' ? '◐' : '☼'}</button>{user ? <button className="btn btn-small btn-quiet" onClick={leave}>Đăng xuất</button> : <NavLink to="/login" className="btn btn-small btn-dark">Đăng nhập <span>↗</span></NavLink>}</nav></div></header>;
}
