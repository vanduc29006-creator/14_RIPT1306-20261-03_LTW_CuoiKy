import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const landlordLinks = [['', 'Tổng quan'], ['rooms', 'Dãy trọ & phòng'], ['contracts', 'Hợp đồng'], ['invoices', 'Hóa đơn'], ['requests', 'Sửa chữa & khách hỏi']];
const tenantLinks = [['', 'Tổng quan'], ['invoices', 'Hóa đơn của tôi'], ['requests', 'Yêu cầu sửa chữa']];
export default function DashboardLayout() {
  const { user } = useAuth();
  const base = user?.role === 'landlord' ? '/landlord' : '/tenant';
  const links = user?.role === 'landlord' ? landlordLinks : tenantLinks;
  return <div className="dashboard-shell"><aside className="dashboard-side"><div className="side-label">KHÔNG GIAN CỦA BẠN</div><div className="profile-chip"><span className="avatar">{user?.name?.slice(0, 1) || 'A'}</span><span><b>{user?.name}</b><small>{user?.role === 'landlord' ? 'Chủ trọ' : 'Người thuê'}</small></span></div><nav className="side-nav">{links.map(([path, label]) => <NavLink key={path} to={`${base}/${path}`} end={path === ''}>{label}<span>›</span></NavLink>)}</nav><NavLink className="back-link" to="/">← Trang phòng trọ</NavLink></aside><section className="dashboard-content"><Outlet /></section></div>;
}
