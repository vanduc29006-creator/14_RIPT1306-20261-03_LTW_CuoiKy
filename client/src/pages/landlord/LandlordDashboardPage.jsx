import { useFetch } from '../../hooks/useFetch';
import { formatVND } from '../../api/client';
import Loading from '../../components/common/Loading';
import Notice from '../../components/common/Notice';
import StatCard from '../../components/common/StatCard';

export default function LandlordDashboardPage() {
  const year = new Date().getFullYear();
  const revenue = useFetch(`/stats/revenue?year=${year}`);
  const debts = useFetch('/stats/debts');
  const rooms = useFetch('/rooms?limit=100');
  if (revenue.loading || debts.loading || rooms.loading) return <Loading />;
  const roomItems = rooms.data?.items || [];
  const occupied = roomItems.filter((room) => room.status === 'occupied').length;
  const vacant = roomItems.filter((room) => room.status === 'vacant').length;
  const maxBar = Math.max(1, ...(revenue.data?.monthly || []).map((item) => item.total));
  return <div className="dashboard-page"><div className="page-title"><div><div className="eyebrow">CHỦ TRỌ / TỔNG QUAN</div><h1>Một góc nhìn rõ ràng.</h1><p className="muted">Tình hình phòng, doanh thu và khoản còn phải thu.</p></div><span className="date-chip">{new Date().toLocaleDateString('vi-VN', { day: 'numeric', month: 'long', year: 'numeric' })}</span></div><Notice tone="error">{revenue.error || debts.error || rooms.error}</Notice><div className="stats-grid"><StatCard label="Tổng số phòng" value={roomItems.length} note={`${occupied} phòng đang có người thuê`} icon="⌂" /><StatCard label="Phòng đang trống" value={vacant} note="Có thể nhận đăng ký xem" icon="◇" /><StatCard label={`Doanh thu ${year}`} value={formatVND(revenue.data?.total)} note="Chỉ tính hóa đơn đã thu" icon="↗" /><StatCard label="Công nợ còn lại" value={formatVND((debts.data || []).reduce((sum, row) => sum + row.total, 0))} note={`${debts.data?.length || 0} hóa đơn chưa thu`} icon="◷" /></div><div className="dashboard-grid"><section className="card chart-card"><div className="section-heading compact"><div><div className="eyebrow">DOANH THU ĐÃ THU</div><h2>Theo tháng</h2></div><span className="chart-total">{year}</span></div><div className="bar-chart">{(revenue.data?.monthly || []).map((item) => <div className="bar-col" key={item.month}><div className="bar-track"><span style={{ height: `${Math.max(item.total ? 8 : 2, item.total / maxBar * 100)}%` }} title={formatVND(item.total)} /></div><small>{item.month}</small></div>)}</div><div className="chart-legend"><span><i /> Tiền đã thu</span><span className="muted">Đơn vị: VND</span></div></section><section className="card debt-card"><div className="section-heading compact"><div><div className="eyebrow">CẦN THEO DÕI</div><h2>Phòng còn nợ</h2></div><span className="count-pill">{debts.data?.length || 0}</span></div>{debts.data?.length ? <div className="debt-list">{debts.data.slice(0, 6).map((debt) => <div className="debt-row" key={`${debt.roomCode}-${debt.month}`}><span><b>{debt.roomCode}</b><small>{debt.tenantName} · {debt.month}</small></span><strong>{formatVND(debt.total)}</strong></div>)}</div> : <div className="empty-inline">Chưa có hóa đơn công nợ.</div>}</section></div></div>;
}
