import React, { useEffect, useState } from 'react';
import {
  Home, Building2, UserCheck, Sun, Moon, Search, Filter,
  FileText, Wrench, Printer, Camera, MapPin, ShieldCheck, X
} from 'lucide-react';
import { apiFetch, SERVER_URL } from './api/client';
import { useAuth } from './context/AuthContext';
import LandlordWorkspace from './components/landlord/LandlordWorkspace';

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
    tenant, description: room.description || '', buildingId: room.building?._id || room.building,
    buildingName: room.building?.name || '', buildingAddress: room.building?.address || '',
    electricPrice: room.building?.electricPrice || 0, waterPrice: room.building?.waterPrice || 0,
    serviceFee: room.building?.serviceFee || 0
  };
};
const invoiceFromApi = (invoice) => ({
  id: `HD-${invoice.month.replace('-', '')}-${invoice.room?.code || 'PHONG'}`, apiId: invoice._id, roomApiId: invoice.room?._id,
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
    id: repair._id, roomId: repair.room?.code || '—', roomApiId: repair.room?._id, title: lines[0] || 'Yêu cầu sửa chữa',
    desc: lines.slice(1).join(' ').trim() || repair.description, date: new Date(repair.createdAt).toLocaleDateString('vi-VN'),
    status: repair.status === 'new' ? 'pending' : repair.status, hasImage: Boolean(repair.images?.length), images: repair.images || []
  };
};
export default function App() {
  const { user, login, logout } = useAuth();
  const [role, setRole] = useState('guest');
  const [darkMode, setDarkMode] = useState(false);
  const [rooms, setRooms] = useState([]);
  const [buildings, setBuildings] = useState([]);
  const [contracts, setContracts] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [revenue, setRevenue] = useState(null);
  const [debts, setDebts] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [tenantContract, setTenantContract] = useState(null);
  const [tenantContracts, setTenantContracts] = useState([]);
  const [busy, setBusy] = useState(false);
  const [loadError, setLoadError] = useState('');

  const [maxPrice, setMaxPrice] = useState(5000000);
  const [minPrice, setMinPrice] = useState(0);
  const [minArea, setMinArea] = useState(0);
  const [roomSearch, setRoomSearch] = useState('');
  const [bookingRoom, setBookingRoom] = useState(null);
  const [bookingForm, setBookingForm] = useState({ name: '', phone: '', date: '', time: '09:00' });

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
        const year = new Date().getFullYear();
        const [rawBuildings, rawContracts, rawTenants, leads, rawInvoices, rawRepairs, rawRevenue, rawDebts] = await Promise.all([
          apiFetch('/buildings'), apiFetch('/contracts'), apiFetch('/users/tenants'), apiFetch('/leads'),
          apiFetch('/invoices'), apiFetch('/repairs'), apiFetch(`/stats/revenue?year=${year}`), apiFetch('/stats/debts')
        ]);
        const tenantNames = Object.fromEntries(rawContracts.filter((item) => item.status === 'active').map((item) => [item.room?._id, item.tenant?.name || '']));
        setBuildings(rawBuildings);
        setContracts(rawContracts);
        setTenants(rawTenants);
        setRevenue(rawRevenue);
        setDebts(rawDebts);
        setRooms(rawRooms.map((room) => roomFromApi(room, tenantNames[room._id] || '')));
        setAppointments(leads.map(leadFromApi));
        setInvoices(rawInvoices.map(invoiceFromApi));
        setTickets(rawRepairs.map(repairFromApi));
      } else {
        const [contracts, rawInvoices, rawRepairs] = await Promise.all([
          apiFetch('/contracts'), apiFetch('/invoices'), apiFetch('/repairs')
        ]);
        const activeContracts = contracts.filter((item) => item.status === 'active').map((item) => {
          const contractRoom = rawRooms.find((room) => room._id === item.room?._id);
          return { ...item, room: { ...item.room, building: contractRoom?.building || item.room?.building } };
        });
        const active = activeContracts.find((item) => item.room?._id === tenantContract?.room?._id)
          || activeContracts.find((item) => rawInvoices.some((invoice) => invoice.room?._id === item.room?._id))
          || activeContracts[0] || null;
        setTenantContracts(activeContracts);
        setTenantContract(active);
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

  const filteredRooms = rooms.filter((room) => room.status === 'available'
    && room.price >= minPrice && room.price <= maxPrice && room.area >= Number(minArea || 0)
    && `${room.id} ${room.description} ${room.buildingName}`.toLowerCase().includes(roomSearch.trim().toLowerCase()));
  const tenantRoomCode = tenantContract?.room?.code || '';
  const tenantBuilding = tenantContract?.room?.building || {};
  const tenantRoomId = tenantContract?.room?._id;
  const tenantRoomInvoices = invoices.filter((invoice) => invoice.roomApiId === tenantRoomId);
  const tenantRoomTickets = tickets.filter((ticket) => ticket.roomApiId === tenantRoomId);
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
              <h1 className="text-2xl md:text-3xl font-bold mb-2">Tìm phòng trọ phù hợp với bạn</h1>
              <p className="text-emerald-100 flex items-center gap-2 text-sm md:text-base">
                <MapPin className="w-4 h-4" /> Phòng trống tại các dãy trọ An Bình · Thông tin giá và diện tích được cập nhật từ hệ thống
              </p>
            </div>

            <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 md:grid-cols-4">
              <label className="relative md:col-span-2"><Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" /><input type="search" value={roomSearch} onChange={(event) => setRoomSearch(event.target.value)} placeholder="Tìm theo mã phòng, dãy trọ hoặc mô tả" className="w-full rounded-lg border border-slate-300 bg-transparent py-2 pl-9 pr-3 text-sm dark:border-slate-700" /></label>
              <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">Giá từ<input type="number" min="0" value={minPrice || ''} onChange={(event) => setMinPrice(Number(event.target.value || 0))} className="w-28 rounded-lg border border-slate-300 bg-transparent px-2 py-2 text-sm dark:border-slate-700" /><span>đ/tháng</span></label>
              <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">Diện tích từ<input type="number" min="0" step="0.1" value={minArea || ''} onChange={(event) => setMinArea(Number(event.target.value || 0))} className="w-20 rounded-lg border border-slate-300 bg-transparent px-2 py-2 text-sm dark:border-slate-700" /><span>m²</span></label>
              <label className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300 md:col-span-2"><Filter className="h-4 w-4 text-emerald-600" />Giá tối đa <strong>{maxPrice.toLocaleString('vi-VN')} đ/tháng</strong><input type="range" min="2500000" max="15000000" step="100000" value={maxPrice} onChange={(event) => setMaxPrice(Number(event.target.value))} className="min-w-40 flex-1 accent-emerald-600" /></label>
              <p className="self-center text-xs text-slate-500 md:col-span-2">Đang hiển thị {filteredRooms.length} phòng còn trống phù hợp.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredRooms.map(room => (
                <div key={room.apiId} className="bg-white dark:bg-slate-900 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col">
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
                      <p className="text-xs text-slate-500">{room.buildingName}{room.buildingAddress ? ` · ${room.buildingAddress}` : ''}</p>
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
          <LandlordWorkspace
            rooms={rooms}
            buildings={buildings}
            contracts={contracts}
            tenants={tenants}
            appointments={appointments}
            invoices={invoices}
            tickets={tickets}
            revenue={revenue}
            debts={debts}
            onRefresh={() => loadData('landlord')}
            onPaid={handleInvoicePaid}
            onLeadStatus={handleLeadStatus}
            onRepairStatus={handleRepairStatus}
          />
        )}

        {role === 'tenant' && (
          <div className="space-y-6">
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-wrap justify-between items-center gap-4">
              <div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">Hợp đồng đang hiệu lực</span>
                <h2 className="text-xl font-bold mt-2">{tenantRoomCode ? `Phòng ${tenantRoomCode} — Khách thuê: ${tenantContract?.tenant?.name || user?.name || 'Bạn'}` : 'Chưa có hợp đồng thuê phòng'}</h2>
                <p className="text-sm text-slate-500">Thời hạn: {dateText(tenantContract?.startDate)} – {dateText(tenantContract?.endDate)} • Tiền cọc: {Number(tenantContract?.deposit || 0).toLocaleString('vi-VN')} đ</p>
                {tenantContracts.length > 1 && <label className="mt-3 block text-xs text-slate-500">Chọn phòng đang thuê<select className="mt-1 block rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100" value={tenantContract?.room?._id || ''} onChange={(event) => setTenantContract(tenantContracts.find((contract) => contract.room?._id === event.target.value) || null)}>{tenantContracts.map((contract) => <option key={contract._id} value={contract.room?._id}>{contract.room?.code} · {contract.room?.building?.name}</option>)}</select></label>}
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
                  <div key={inv.apiId} className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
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
                      <p>Phí dịch vụ: {Number(inv.serviceFee || 0).toLocaleString('vi-VN')} đ</p>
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
