import React, { useEffect, useState } from 'react';
import {
  Home, Building2, UserCheck, Sun, Moon, Search, Filter,
  Calendar, CheckCircle2, Clock, Zap, Droplets, FileText,
  Wrench, AlertTriangle, Plus, Printer, Camera, TrendingUp,
  Phone, MapPin, ShieldCheck, X
} from 'lucide-react';
import { apiFetch, SERVER_URL } from './api/client';
import { useAuth } from './context/AuthContext';

const ROOM_IMAGES = [
  'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&q=85',
  'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&q=85',
  'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=85',
  'https://images.unsplash.com/photo-1484154218962-a197022b5858?w=800&q=85',
  'https://images.unsplash.com/photo-1554995207-c18c203602cb?w=800&q=85'
];
const roomFromApi = (room, tenant = '') => {
  const code = room.code || 'P000';
  const digits = Number(code.replace(/\D/g, '')) || 0;
  return {
    id: code, apiId: room._id, floor: Math.floor(digits / 100), area: room.area,
    price: room.price, status: room.status === 'vacant' ? 'available' : room.status,
    amenities: room.amenities || [], img: ROOM_IMAGES[(digits || 0) % ROOM_IMAGES.length],
    tenant, description: room.description || ''
  };
};
const invoiceFromApi = (invoice) => ({
  id: `HD-${invoice.month.replace('-', '')}-${invoice.room?.code || 'PHONG'}`, apiId: invoice._id,
  roomId: invoice.room?.code || '—', month: `${invoice.month.slice(5)}/${invoice.month.slice(0, 4)}`,
  monthKey: invoice.month, roomPrice: invoice.roomPrice, oldElec: invoice.oldElectric,
  newElec: invoice.newElectric, oldWater: invoice.oldWater, newWater: invoice.newWater,
  serviceFee: invoice.serviceFee, electricPrice: invoice.electricPrice, waterPrice: invoice.waterPrice,
  total: invoice.total, status: invoice.paid ? 'paid' : 'unpaid'
});
const leadFromApi = (lead) => {
  const schedule = lead.message?.match(/Lịch hẹn xem phòng:\s*(\d{4}-\d{2}-\d{2}) lúc (\d{2}:\d{2})/i);
  return {
    id: lead._id, roomId: lead.room?.code || '—', name: lead.name, phone: lead.phone,
    email: lead.email, date: schedule?.[1] || new Date(lead.createdAt).toLocaleDateString('sv-SE'),
    time: schedule?.[2] || 'Chưa hẹn', status: lead.status === 'new' ? 'pending' : 'confirmed'
  };
};
const repairFromApi = (repair) => {
  const lines = (repair.description || '').split('\n');
  return {
    id: repair._id, roomId: repair.room?.code || '—', title: lines[0] || 'Yêu cầu sửa chữa',
    desc: lines.slice(1).join(' ').trim() || repair.description, date: new Date(repair.createdAt).toLocaleDateString('vi-VN'),
    status: repair.status === 'new' ? 'pending' : repair.status, hasImage: Boolean(repair.images?.length), images: repair.images || []
  };
};
const currentMonth = new Date().toISOString().slice(0, 7);

export default function App() {
  const { user, login, logout } = useAuth();
  const [role, setRole] = useState('guest');
  const [darkMode, setDarkMode] = useState(false);
  const [rooms, setRooms] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [tenantContract, setTenantContract] = useState(null);
  const [busy, setBusy] = useState(false);
  const [loadError, setLoadError] = useState('');

  const [statusFilter, setStatusFilter] = useState('all');
  const [maxPrice, setMaxPrice] = useState(5000000);
  const [bookingRoom, setBookingRoom] = useState(null);
  const [bookingForm, setBookingForm] = useState({ name: '', phone: '', date: '', time: '09:00' });

  const [landlordTab, setLandlordTab] = useState('rooms');
  const [meterForm, setMeterForm] = useState({ roomId: '', month: currentMonth, oldElec: 0, newElec: 100, oldWater: 0, newWater: 10 });

  const [ticketForm, setTicketForm] = useState({ title: '', desc: '', file: null });
  const [selectedReceipt, setSelectedReceipt] = useState(null);

  const loadData = async (selectedRole = role) => {
    setLoadError('');
    try {
      const roomResult = await apiFetch('/rooms?limit=100');
      const rawRooms = roomResult.items || [];
      setRooms(rawRooms.map((room) => roomFromApi(room)));
      if (selectedRole === 'guest') return;

      if (selectedRole === 'landlord') {
        const [contracts, leads, rawInvoices, rawRepairs] = await Promise.all([
          apiFetch('/contracts'), apiFetch('/leads'), apiFetch('/invoices'), apiFetch('/repairs')
        ]);
        const tenants = Object.fromEntries(contracts.filter((item) => item.status === 'active').map((item) => [item.room?._id, item.tenant?.name || '']));
        setRooms(rawRooms.map((room) => roomFromApi(room, tenants[room._id] || '')));
        setAppointments(leads.map(leadFromApi));
        setInvoices(rawInvoices.map(invoiceFromApi));
        setTickets(rawRepairs.map(repairFromApi));
        const occupied = rawRooms.find((room) => room.status === 'occupied' && rawInvoices.some((item) => item.room?._id === room._id)) || rawRooms.find((room) => room.status === 'occupied');
        if (occupied) {
          const prior = rawInvoices.filter((item) => item.room?._id === occupied._id).sort((a, b) => b.month.localeCompare(a.month))[0];
          setMeterForm((current) => ({ ...current, roomId: occupied._id, oldElec: prior?.newElectric || 0, newElec: (prior?.newElectric || 0) + 100, oldWater: prior?.newWater || 0, newWater: (prior?.newWater || 0) + 10 }));
        }
      } else {
        const [contracts, rawInvoices, rawRepairs] = await Promise.all([
          apiFetch('/contracts'), apiFetch('/invoices'), apiFetch('/repairs')
        ]);
        const active = contracts.find((item) => item.status === 'active' && rawInvoices.some((invoice) => invoice.room?._id === item.room?._id)) || contracts.find((item) => item.status === 'active') || null;
        const contractRoom = active && rawRooms.find((room) => room._id === active.room?._id);
        setTenantContract(active ? { ...active, room: { ...active.room, building: contractRoom?.building || active.room?.building } } : null);
        setInvoices(rawInvoices.map(invoiceFromApi));
        setTickets(rawRepairs.map(repairFromApi));
      }
    } catch (error) {
      setLoadError(error.message || 'Không tải được dữ liệu từ máy chủ.');
    }
  };

  useEffect(() => { setRole(user?.role || 'guest'); }, [user]);
  useEffect(() => { loadData(role); }, [role]);

  const switchRole = async (nextRole) => {
    setLoadError('');
    if (nextRole === 'guest') {
      logout();
      setRole('guest');
      return;
    }
    const email = nextRole === 'landlord' ? 'chutro@demo.local' : 'nguoithue1@demo.local';
    if (user?.role !== nextRole) {
      setBusy(true);
      try {
        logout();
        await login(email, 'Demo@12345');
        setRole(nextRole);
      } catch (error) {
        setLoadError(error.message || 'Không đăng nhập được tài khoản demo.');
      } finally { setBusy(false); }
    } else {
      setRole(nextRole);
      await loadData(nextRole);
    }
  };

  const calcTotal = (inv) => {
    if (Number.isFinite(Number(inv.total))) return Number(inv.total);
    const elecCost = (inv.newElec - inv.oldElec) * (inv.electricPrice || 3800);
    const waterCost = (inv.newWater - inv.oldWater) * (inv.waterPrice || 25000);
    return inv.roomPrice + elecCost + waterCost + inv.serviceFee;
  };

  const handleBookRoom = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/leads', { method: 'POST', body: JSON.stringify({
        roomId: bookingRoom.apiId, name: bookingForm.name, phone: bookingForm.phone,
        message: `Lịch hẹn xem phòng: ${bookingForm.date} lúc ${bookingForm.time}`
      }) });
      setBookingRoom(null);
      setBookingForm({ name: '', phone: '', date: '', time: '09:00' });
      alert('Đã gửi lịch hẹn xem phòng thành công!');
    } catch (error) { setLoadError(error.message); }
  };

  const handleCreateInvoice = async (e) => {
    e.preventDefault();
    try {
      const result = await apiFetch('/invoices/bulk', { method: 'POST', body: JSON.stringify({
        month: meterForm.month,
        rows: [{ roomId: meterForm.roomId, oldElectric: Number(meterForm.oldElec), newElectric: Number(meterForm.newElec), oldWater: Number(meterForm.oldWater), newWater: Number(meterForm.newWater) }]
      }) });
      await loadData('landlord');
      alert(result.message || 'Đã phát hành hóa đơn.');
    } catch (error) { setLoadError(error.message); }
  };

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    if (!tenantContract?.room?._id) { setLoadError('Tài khoản này chưa có hợp đồng thuê phòng hiệu lực.'); return; }
    try {
      const form = new FormData();
      form.append('roomId', tenantContract.room._id);
      form.append('description', `${ticketForm.title}\n${ticketForm.desc}`.trim());
      if (ticketForm.file) form.append('images', ticketForm.file);
      await apiFetch('/repairs', { method: 'POST', body: form });
      setTicketForm({ title: '', desc: '', file: null });
      await loadData('tenant');
      alert('Đã gửi yêu cầu sửa chữa tới Chủ trọ!');
    } catch (error) { setLoadError(error.message); }
  };

  const handleRoomStatus = async (room, status) => {
    try {
      await apiFetch(`/rooms/${room.apiId}`, { method: 'PUT', body: JSON.stringify({ status: status === 'available' ? 'vacant' : status }) });
      await loadData('landlord');
    } catch (error) { setLoadError(error.message); }
  };

  const handleLeadStatus = async (lead) => {
    try {
      await apiFetch(`/leads/${lead.id}/status`, { method: 'PATCH', body: JSON.stringify({ status: 'contacted' }) });
      await loadData('landlord');
    } catch (error) { setLoadError(error.message); }
  };

  const handleRepairStatus = async (repair, status) => {
    try {
      await apiFetch(`/repairs/${repair.id}/status`, { method: 'PATCH', body: JSON.stringify({ status: status === 'pending' ? 'new' : status }) });
      await loadData(role);
    } catch (error) { setLoadError(error.message); }
  };

  const handleInvoicePaid = async (invoice) => {
    if (invoice.status === 'paid') return;
    try {
      await apiFetch(`/invoices/${invoice.apiId}/paid`, { method: 'PATCH', body: JSON.stringify({}) });
      await loadData('landlord');
    } catch (error) { setLoadError(error.message); }
  };

  const filteredRooms = rooms.filter(r =>
    (statusFilter === 'all' || r.status === statusFilter) && r.price <= maxPrice
  );
  const tenantRoomCode = tenantContract?.room?.code || '';
  const tenantBuilding = tenantContract?.room?.building || {};
  const tenantRoomInvoices = invoices.filter((invoice) => invoice.roomId === tenantRoomCode);
  const tenantRoomTickets = tickets.filter((ticket) => ticket.roomId === tenantRoomCode);
  const dateText = (value) => value ? new Date(value).toLocaleDateString('vi-VN') : '—';

  return (
    <div className={darkMode ? 'dark bg-slate-950 text-slate-100 min-h-screen' : 'bg-slate-50 text-slate-900 min-h-screen'}>
      <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-bold text-lg text-emerald-600 dark:text-emerald-400">
            <Building2 className="w-6 h-6" />
            <span>Nhà Trọ An Bình</span>
          </div>

          <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-sm font-medium">
            <button
              onClick={() => switchRole('guest')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition ${role === 'guest' ? 'bg-emerald-600 text-white shadow' : 'text-slate-600 dark:text-slate-300'}`}
            >
              <Home className="w-4 h-4" /> Khách tìm phòng
            </button>
            <button
              onClick={() => switchRole('landlord')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition ${role === 'landlord' ? 'bg-emerald-600 text-white shadow' : 'text-slate-600 dark:text-slate-300'}`}
            >
              <ShieldCheck className="w-4 h-4" /> Chủ trọ
            </button>
            <button
              onClick={() => switchRole('tenant')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition ${role === 'tenant' ? 'bg-emerald-600 text-white shadow' : 'text-slate-600 dark:text-slate-300'}`}
            >
              <UserCheck className="w-4 h-4" /> Người thuê
            </button>
          </div>

          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
            title="Chuyển chế độ Sáng/Tối"
          >
            {darkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-slate-600" />}
          </button>
        </div>
      </header>

      {loadError && <div className="max-w-6xl mx-auto px-4 pt-4"><div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 flex justify-between gap-3"><span>{loadError}</span><button onClick={() => setLoadError('')} aria-label="Đóng thông báo"><X className="w-4 h-4" /></button></div></div>}
      {busy && <div className="max-w-6xl mx-auto px-4 pt-4 text-sm text-emerald-700">Đang đăng nhập tài khoản demo…</div>}

      <main className="max-w-6xl mx-auto px-4 py-6">
        {role === 'guest' && (
          <div className="space-y-6">
            <div className="rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-700 text-white p-6 md:p-8 shadow-lg">
              <h1 className="text-2xl md:text-3xl font-bold mb-2">Không gian sống hiện đại, an ninh 24/7</h1>
              <p className="text-emerald-100 flex items-center gap-2 text-sm md:text-base">
                <MapPin className="w-4 h-4" /> Số 18 Ngõ 102 Trần Phú, Hà Đông, Hà Nội • Gần PTIT & ĐH Kiến Trúc
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-emerald-600" />
                <span className="font-medium text-sm">Trạng thái:</span>
                {['all', 'available', 'occupied'].map(st => (
                  <button
                    key={st}
                    onClick={() => setStatusFilter(st)}
                    className={`px-3 py-1 rounded-full text-xs font-medium ${statusFilter === st ? 'bg-emerald-600 text-white' : 'bg-slate-100 dark:bg-slate-800'}`}
                  >
                    {st === 'all' ? 'Tất cả' : st === 'available' ? 'Còn trống' : 'Đã thuê'}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-3 text-sm">
                <span>Giá tối đa: <strong>{(maxPrice / 1000000).toFixed(1)} tr/tháng</strong></span>
                <input
                  type="range" min="2500000" max="5000000" step="100000"
                  value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="accent-emerald-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredRooms.map(room => (
                <div key={room.id} className="bg-white dark:bg-slate-900 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col">
                  <div className="relative h-48">
                    <img src={room.img} alt={room.id} className="w-full h-full object-cover" />
                    <span className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-semibold ${
                      room.status === 'available' ? 'bg-emerald-500 text-white' :
                      room.status === 'occupied' ? 'bg-slate-700 text-white' : 'bg-amber-500 text-white'
                    }`}>
                      {room.status === 'available' ? 'Còn trống' : room.status === 'occupied' ? 'Đã có khách' : 'Đang bảo trì'}
                    </span>
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <h3 className="text-lg font-bold">Phòng {room.id} (Tầng {room.floor})</h3>
                        <span className="text-sm text-slate-500">{room.area} m²</span>
                      </div>
                      <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400">
                        {room.price.toLocaleString('vi-VN')} đ<span className="text-xs font-normal text-slate-500">/tháng</span>
                      </p>
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {room.amenities.map(a => (
                          <span key={a} className="text-xs px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">{a}</span>
                        ))}
                      </div>
                    </div>
                    <button
                      disabled={room.status !== 'available'}
                      onClick={() => setBookingRoom(room)}
                      className="w-full py-2.5 rounded-xl font-semibold text-sm transition bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:text-slate-500 text-white"
                    >
                      {room.status === 'available' ? 'Đặt lịch hẹn xem phòng' : 'Không khả dụng'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {role === 'landlord' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <p className="text-xs text-slate-500">Tổng số phòng</p>
                <p className="text-2xl font-bold mt-1">{rooms.length} phòng</p>
              </div>
              <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <p className="text-xs text-slate-500">Tỷ lệ lấp đầy</p>
                <p className="text-2xl font-bold mt-1 text-emerald-600">{rooms.length ? Math.round((rooms.filter(r => r.status === 'occupied').length / rooms.length) * 100) : 0}%</p>
              </div>
              <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <p className="text-xs text-slate-500">Lịch hẹn chờ duyệt</p>
                <p className="text-2xl font-bold mt-1 text-amber-500">{appointments.filter(a => a.status === 'pending').length}</p>
              </div>
              <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <p className="text-xs text-slate-500">Giá thuê phòng đang có khách</p>
                <p className="text-2xl font-bold mt-1 text-blue-600">{rooms.filter(r => r.status === 'occupied').reduce((sum, room) => sum + room.price, 0).toLocaleString('vi-VN')} đ</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
              {[
                { id: 'rooms', label: 'Danh sách phòng' },
                { id: 'appointments', label: `Lịch hẹn khách (${appointments.length})` },
                { id: 'billing', label: 'Chốt điện nước & Hóa đơn' },
                { id: 'tickets', label: `Yêu cầu sửa chữa (${tickets.length})` }
              ].map(t => (
                <button
                  key={t.id}
                  onClick={() => setLandlordTab(t.id)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium ${landlordTab === t.id ? 'bg-emerald-600 text-white' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800'}`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {landlordTab === 'rooms' && (
              <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500">
                    <tr>
                      <th className="p-3">Phòng</th>
                      <th className="p-3">Diện tích</th>
                      <th className="p-3">Giá thuê</th>
                      <th className="p-3">Khách thuê</th>
                      <th className="p-3">Trạng thái</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {rooms.map(r => (
                      <tr key={r.id}>
                        <td className="p-3 font-bold">{r.id}</td>
                        <td className="p-3">{r.area} m²</td>
                        <td className="p-3">{r.price.toLocaleString('vi-VN')} đ</td>
                        <td className="p-3">{r.tenant || '—'}</td>
                        <td className="p-3">
                          <select
                            value={r.status}
                            onChange={(e) => handleRoomStatus(r, e.target.value)}
                            className="px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                          >
                            <option value="available">Còn trống</option>
                            <option value="occupied">Đã thuê</option>
                            <option value="maintenance">Bảo trì</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {landlordTab === 'appointments' && (
              <div className="space-y-3">
                {appointments.map(app => (
                  <div key={app.id} className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <span className="text-xs font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 mr-2">Phòng {app.roomId}</span>
                      <span className="font-bold">{app.name}</span> — <span className="text-sm text-slate-500">{app.phone}</span>
                      <p className="text-xs text-slate-500 mt-1">Thời gian hẹn: {app.time} ngày {app.date}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {app.status === 'pending' ? (
                        <button
                          onClick={() => handleLeadStatus(app)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-medium"
                        >
                          Xác nhận lịch hẹn
                        </button>
                      ) : (
                        <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1"><CheckCircle2 className="w-4 h-4" /> Đã duyệt</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {landlordTab === 'billing' && (
              <div className="grid md:grid-cols-2 gap-6">
                <form onSubmit={handleCreateInvoice} className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
                  <h3 className="font-bold text-base flex items-center gap-2"><Zap className="w-4 h-4 text-amber-500" /> Nhập chỉ số & Xuất hóa đơn</h3>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <label className="block text-xs mb-1">Chọn phòng</label>
                      <select value={meterForm.roomId} onChange={e => {
                        const room = rooms.find(item => item.apiId === e.target.value);
                        const previous = invoices.filter(invoice => invoice.roomId === room?.id).sort((a, b) => b.monthKey.localeCompare(a.monthKey))[0];
                        const oldElec = previous?.newElec || 0;
                        const oldWater = previous?.newWater || 0;
                        setMeterForm({ ...meterForm, roomId: e.target.value, oldElec, oldWater, newElec: oldElec + 100, newWater: oldWater + 10 });
                      }} className="w-full p-2 rounded border dark:bg-slate-800 dark:border-slate-700">
                        {rooms.filter(r => r.status === 'occupied').map(r => <option key={r.id} value={r.apiId}>{r.id} - {r.tenant || 'Đã thuê'}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs mb-1">Kỳ hóa đơn</label>
                      <input type="month" required value={meterForm.month} onChange={e => setMeterForm({ ...meterForm, month: e.target.value })} className="w-full p-2 rounded border dark:bg-slate-800 dark:border-slate-700" />
                    </div>
                    <div>
                      <label className="block text-xs mb-1">Điện cũ (kWh)</label>
                      <input type="number" value={meterForm.oldElec} onChange={e => setMeterForm({ ...meterForm, oldElec: e.target.value })} className="w-full p-2 rounded border dark:bg-slate-800 dark:border-slate-700" />
                    </div>
                    <div>
                      <label className="block text-xs mb-1">Điện mới (kWh)</label>
                      <input type="number" value={meterForm.newElec} onChange={e => setMeterForm({ ...meterForm, newElec: e.target.value })} className="w-full p-2 rounded border dark:bg-slate-800 dark:border-slate-700" />
                    </div>
                    <div>
                      <label className="block text-xs mb-1">Nước cũ (m³)</label>
                      <input type="number" value={meterForm.oldWater} onChange={e => setMeterForm({ ...meterForm, oldWater: e.target.value })} className="w-full p-2 rounded border dark:bg-slate-800 dark:border-slate-700" />
                    </div>
                    <div>
                      <label className="block text-xs mb-1">Nước mới (m³)</label>
                      <input type="number" value={meterForm.newWater} onChange={e => setMeterForm({ ...meterForm, newWater: e.target.value })} className="w-full p-2 rounded border dark:bg-slate-800 dark:border-slate-700" />
                    </div>
                  </div>
                  <button type="submit" className="w-full py-2.5 rounded-lg bg-emerald-600 text-white font-semibold text-sm">
                    Phát hành hóa đơn tự động
                  </button>
                </form>

                <div className="space-y-3">
                  <h3 className="font-bold text-base">Danh sách hóa đơn đã xuất</h3>
                  {invoices.map(inv => (
                    <div key={inv.id} className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex justify-between items-center">
                      <div>
                        <p className="font-bold text-sm">{inv.id} • Phòng {inv.roomId} (T{inv.month})</p>
                        <p className="text-emerald-600 font-bold">{calcTotal(inv).toLocaleString('vi-VN')} đ</p>
                      </div>
                      <button
                        onClick={() => handleInvoicePaid(inv)}
                        disabled={inv.status === 'paid'}
                        className={`px-3 py-1 rounded-full text-xs font-semibold disabled:cursor-default ${inv.status === 'paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}
                      >
                        {inv.status === 'paid' ? 'Đã thanh toán' : 'Chưa thu tiền'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {landlordTab === 'tickets' && (
              <div className="space-y-3">
                {tickets.map(tk => (
                  <div key={tk.id} className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex justify-between items-center">
                    <div>
                      <span className="text-xs font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800 mr-2">{tk.roomId}</span>
                      <span className="font-bold text-sm">{tk.title}</span>
                      <p className="text-xs text-slate-500 mt-1">{tk.desc} • Gửi ngày {tk.date}</p>
                    </div>
                    <select
                      value={tk.status}
                      onChange={e => handleRepairStatus(tk, e.target.value)}
                      className="text-xs p-1.5 rounded border dark:bg-slate-800 dark:border-slate-700"
                    >
                      <option value="pending">Chờ tiếp nhận</option>
                      <option value="in_progress">Đang sửa</option>
                      <option value="done">Đã hoàn thành</option>
                    </select>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {role === 'tenant' && (
          <div className="space-y-6">
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-wrap justify-between items-center gap-4">
              <div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">Hợp đồng đang hiệu lực</span>
                <h2 className="text-xl font-bold mt-2">{tenantRoomCode ? `Phòng ${tenantRoomCode} — Khách thuê: ${tenantContract?.tenant?.name || user?.name || 'Bạn'}` : 'Chưa có hợp đồng thuê phòng'}</h2>
                <p className="text-sm text-slate-500">Thời hạn: {dateText(tenantContract?.startDate)} – {dateText(tenantContract?.endDate)} • Tiền cọc: {Number(tenantContract?.deposit || 0).toLocaleString('vi-VN')} đ</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-500">Đơn giá dịch vụ</p>
                <p className="text-sm font-medium">Điện: {Number(tenantBuilding.electricPrice || 0).toLocaleString('vi-VN')}đ/kWh • Nước: {Number(tenantBuilding.waterPrice || 0).toLocaleString('vi-VN')}đ/m³</p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h3 className="font-bold text-base flex items-center gap-2"><FileText className="w-4 h-4 text-emerald-600" /> Hóa đơn tiền trọ của bạn</h3>
                {tenantRoomInvoices.map(inv => (
                  <div key={inv.id} className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="font-bold">Tháng {inv.month} ({inv.id})</span>
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${inv.status === 'paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                        {inv.status === 'paid' ? 'Đã thanh toán' : 'Chờ thanh toán'}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 space-y-1">
                      <p>Tiền phòng: {inv.roomPrice.toLocaleString('vi-VN')} đ</p>
                      <p>Điện ({inv.newElec - inv.oldElec} kWh): {((inv.newElec - inv.oldElec) * (inv.electricPrice || tenantBuilding.electricPrice || 0)).toLocaleString('vi-VN')} đ</p>
                      <p>Nước ({inv.newWater - inv.oldWater} m³): {((inv.newWater - inv.oldWater) * (inv.waterPrice || tenantBuilding.waterPrice || 0)).toLocaleString('vi-VN')} đ</p>
                    </div>
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
                      <span className="font-bold text-emerald-600">{calcTotal(inv).toLocaleString('vi-VN')} đ</span>
                      <button
                        onClick={() => setSelectedReceipt(inv)}
                        className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 font-medium"
                      >
                        <Printer className="w-3.5 h-3.5" /> Xuất biên lai PDF
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-4">
                <form onSubmit={handleCreateTicket} className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
                  <h3 className="font-bold text-base flex items-center gap-2"><Wrench className="w-4 h-4 text-amber-500" /> Báo hỏng / Yêu cầu sửa chữa</h3>
                  <input
                    type="text" required placeholder="Tiêu đề sự cố (VD: Hỏng bóng đèn hành lang)"
                    value={ticketForm.title} onChange={e => setTicketForm({ ...ticketForm, title: e.target.value })}
                    className="w-full p-2 text-sm rounded border dark:bg-slate-800 dark:border-slate-700"
                  />
                  <textarea
                    rows="2" placeholder="Mô tả chi tiết tình trạng..."
                    value={ticketForm.desc} onChange={e => setTicketForm({ ...ticketForm, desc: e.target.value })}
                    className="w-full p-2 text-sm rounded border dark:bg-slate-800 dark:border-slate-700"
                  />
                  <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                    <Camera className="w-4 h-4" /> Ảnh hiện trường (không bắt buộc)
                    <input type="file" accept="image/*" onChange={e => setTicketForm({ ...ticketForm, file: e.target.files?.[0] || null })} className="max-w-[220px] text-xs" />
                  </label>
                  <button type="submit" className="w-full py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-semibold text-sm">
                    Gửi yêu cầu ngay
                  </button>
                </form>

                <div className="space-y-2">
                  <h4 className="text-sm font-bold">Lịch sử yêu cầu phòng {tenantRoomCode || '—'}</h4>
                  {tenantRoomTickets.map(t => (
                    <div key={t.id} className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex justify-between items-center text-xs">
                      <div>
                        <p className="font-bold">{t.title}</p>
                        <p className="text-slate-500">{t.date} {t.hasImage && '• Có ảnh đính kèm'}</p>
                        {t.images.map((imagePath) => <a key={imagePath} className="text-emerald-700 underline" href={`${SERVER_URL}${imagePath}`} target="_blank" rel="noreferrer">Xem ảnh</a>)}
                      </div>
                      <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-medium">
                        {t.status === 'pending' ? 'Chờ xử lý' : t.status === 'in_progress' ? 'Đang sửa' : 'Xong'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {bookingRoom && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form onSubmit={handleBookRoom} className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-lg">Đặt lịch xem phòng {bookingRoom.id}</h3>
              <button type="button" onClick={() => setBookingRoom(null)}><X className="w-5 h-5" /></button>
            </div>
            <input type="text" required placeholder="Họ và tên của bạn" value={bookingForm.name} onChange={e => setBookingForm({ ...bookingForm, name: e.target.value })} className="w-full p-2.5 text-sm rounded-lg border dark:bg-slate-800 dark:border-slate-700" />
            <input type="tel" required placeholder="Số điện thoại liên hệ" value={bookingForm.phone} onChange={e => setBookingForm({ ...bookingForm, phone: e.target.value })} className="w-full p-2.5 text-sm rounded-lg border dark:bg-slate-800 dark:border-slate-700" />
            <div className="grid grid-cols-2 gap-3">
              <input type="date" required value={bookingForm.date} onChange={e => setBookingForm({ ...bookingForm, date: e.target.value })} className="w-full p-2.5 text-sm rounded-lg border dark:bg-slate-800 dark:border-slate-700" />
              <input type="time" required value={bookingForm.time} onChange={e => setBookingForm({ ...bookingForm, time: e.target.value })} className="w-full p-2.5 text-sm rounded-lg border dark:bg-slate-800 dark:border-slate-700" />
            </div>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-emerald-600 text-white font-semibold text-sm">Xác nhận đặt lịch</button>
          </form>
        </div>
      )}

      {selectedReceipt && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white text-slate-900 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex justify-between items-center border-b pb-3">
              <div>
                <h3 className="font-bold text-lg text-emerald-700">BIÊN LAI THU TIỀN TRỌ</h3>
                <p className="text-xs text-slate-500">Nhà Trọ An Bình • Mã: {selectedReceipt.id}</p>
              </div>
              <button onClick={() => setSelectedReceipt(null)}><X className="w-5 h-5" /></button>
            </div>
            <div className="text-sm space-y-2">
              <p><strong>Phòng:</strong> {selectedReceipt.roomId} — <strong>Kỳ:</strong> {selectedReceipt.month}</p>
              <p><strong>Tiền phòng:</strong> {selectedReceipt.roomPrice.toLocaleString('vi-VN')} đ</p>
              <p><strong>Tiền điện ({selectedReceipt.newElec - selectedReceipt.oldElec} kWh):</strong> {((selectedReceipt.newElec - selectedReceipt.oldElec) * (selectedReceipt.electricPrice || 3800)).toLocaleString('vi-VN')} đ</p>
              <p><strong>Tiền nước ({selectedReceipt.newWater - selectedReceipt.oldWater} m³):</strong> {((selectedReceipt.newWater - selectedReceipt.oldWater) * (selectedReceipt.waterPrice || 25000)).toLocaleString('vi-VN')} đ</p>
              <p><strong>Phí dịch vụ:</strong> {selectedReceipt.serviceFee.toLocaleString('vi-VN')} đ</p>
              <div className="pt-2 border-t text-base font-bold flex justify-between">
                <span>Tổng cộng:</span>
                <span className="text-emerald-700">{calcTotal(selectedReceipt).toLocaleString('vi-VN')} đ</span>
              </div>
            </div>
            <button onClick={() => window.print()} className="w-full py-2.5 rounded-xl bg-emerald-600 text-white font-semibold text-sm flex items-center justify-center gap-2">
              <Printer className="w-4 h-4" /> In / Lưu dưới dạng PDF
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
