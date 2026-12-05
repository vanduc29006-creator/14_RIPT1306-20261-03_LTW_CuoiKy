import React, { useState } from 'react';
import { 
  Home, Building2, UserCheck, Sun, Moon, Search, Filter, 
  Calendar, CheckCircle2, Clock, Zap, Droplets, FileText, 
  Wrench, AlertTriangle, Plus, Printer, Camera, TrendingUp,
  Phone, MapPin, ShieldCheck, X
} from 'lucide-react';

const INITIAL_ROOMS = [
  { id: 'P.101', floor: 1, area: 25, price: 3200000, status: 'available', amenities: ['Điều hòa', 'Nóng lạnh', 'Ban công'], img: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=600&q=80' },
  { id: 'P.102', floor: 1, area: 22, price: 2800000, status: 'occupied', tenant: 'Trần Văn Nam', amenities: ['Điều hòa', 'Nóng lạnh'], img: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=600&q=80' },
  { id: 'P.201', floor: 2, area: 30, price: 3800000, status: 'available', amenities: ['Điều hòa', 'Nóng lạnh', 'Gác xép', 'Máy giặt chung'], img: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=600&q=80' },
  { id: 'P.202', floor: 2, area: 28, price: 3500000, status: 'occupied', tenant: 'Nguyễn Văn Đức', amenities: ['Điều hòa', 'Nóng lạnh', 'Ban công', 'Tủ lạnh'], img: 'https://images.unsplash.com/photo-1484154218962-a197022b5858?w=600&q=80' },
  { id: 'P.301', floor: 3, area: 25, price: 3100000, status: 'maintenance', amenities: ['Điều hòa', 'Nóng lạnh'], img: 'https://images.unsplash.com/photo-1554995207-c18c203602cb?w=600&q=80' },
];

const INITIAL_APPOINTMENTS = [
  { id: 1, roomId: 'P.101', name: 'Lê Thị Hoa', phone: '0987654321', date: '2026-12-06', time: '14:00', status: 'pending' }
];

const INITIAL_INVOICES = [
  { id: 'HD-1126-202', roomId: 'P.202', month: '11/2026', roomPrice: 3500000, oldElec: 1240, newElec: 1360, oldWater: 85, newWater: 93, serviceFee: 150000, status: 'paid' },
  { id: 'HD-1226-202', roomId: 'P.202', month: '12/2026', roomPrice: 3500000, oldElec: 1360, newElec: 1495, oldWater: 93, newWater: 102, serviceFee: 150000, status: 'unpaid' }
];

const INITIAL_TICKETS = [
  { id: 'SC-01', roomId: 'P.202', title: 'Vòi nước bồn rửa mặt bị rỉ nhẹ', desc: 'Rỉ nước ở khớp nối dưới chậu rửa khi mở mạnh.', status: 'in_progress', date: '03/12/2026', hasImage: true }
];

export default function App() {
  const [role, setRole] = useState('guest');
  const [darkMode, setDarkMode] = useState(false);

  const [rooms, setRooms] = useState(INITIAL_ROOMS);
  const [appointments, setAppointments] = useState(INITIAL_APPOINTMENTS);
  const [invoices, setInvoices] = useState(INITIAL_INVOICES);
  const [tickets, setTickets] = useState(INITIAL_TICKETS);

  const [statusFilter, setStatusFilter] = useState('all');
  const [maxPrice, setMaxPrice] = useState(5000000);
  const [bookingRoom, setBookingRoom] = useState(null);
  const [bookingForm, setBookingForm] = useState({ name: '', phone: '', date: '', time: '09:00' });

  const [landlordTab, setLandlordTab] = useState('rooms');
  const [meterForm, setMeterForm] = useState({ roomId: 'P.202', month: '01/2027', oldElec: 1495, newElec: 1610, oldWater: 102, newWater: 110 });

  const [ticketForm, setTicketForm] = useState({ title: '', desc: '', hasImage: false });
  const [selectedReceipt, setSelectedReceipt] = useState(null);

  const calcTotal = (inv) => {
    const elecCost = (inv.newElec - inv.oldElec) * 3500;
    const waterCost = (inv.newWater - inv.oldWater) * 20000;
    return inv.roomPrice + elecCost + waterCost + inv.serviceFee;
  };

  const handleBookRoom = (e) => {
    e.preventDefault();
    setAppointments([...appointments, { id: Date.now(), roomId: bookingRoom.id, ...bookingForm, status: 'pending' }]);
    setBookingRoom(null);
    setBookingForm({ name: '', phone: '', date: '', time: '09:00' });
    alert('Đã gửi lịch hẹn xem phòng thành công!');
  };

  const handleCreateInvoice = (e) => {
    e.preventDefault();
    const targetRoom = rooms.find(r => r.id === meterForm.roomId);
    const newInv = {
      id: `HD-${Date.now().toString().slice(-4)}-${meterForm.roomId.replace('.', '')}`,
      roomId: meterForm.roomId,
      month: meterForm.month,
      roomPrice: targetRoom ? targetRoom.price : 3500000,
      oldElec: Number(meterForm.oldElec),
      newElec: Number(meterForm.newElec),
      oldWater: Number(meterForm.oldWater),
      newWater: Number(meterForm.newWater),
      serviceFee: 150000,
      status: 'unpaid'
    };
    setInvoices([newInv, ...invoices]);
    alert(`Đã phát hành hóa đơn tháng ${meterForm.month} cho phòng ${meterForm.roomId}!`);
  };

  const handleCreateTicket = (e) => {
    e.preventDefault();
    if (!ticketForm.title) return;
    setTickets([{ id: `SC-0${tickets.length + 1}`, roomId: 'P.202', ...ticketForm, status: 'pending', date: '05/12/2026' }, ...tickets]);
    setTicketForm({ title: '', desc: '', hasImage: false });
    alert('Đã gửi yêu cầu sửa chữa tới Chủ trọ!');
  };

  const filteredRooms = rooms.filter(r => 
    (statusFilter === 'all' || r.status === statusFilter) && r.price <= maxPrice
  );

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
              onClick={() => setRole('guest')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition ${role === 'guest' ? 'bg-emerald-600 text-white shadow' : 'text-slate-600 dark:text-slate-300'}`}
            >
              <Home className="w-4 h-4" /> Khách tìm phòng
            </button>
            <button
              onClick={() => setRole('landlord')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition ${role === 'landlord' ? 'bg-emerald-600 text-white shadow' : 'text-slate-600 dark:text-slate-300'}`}
            >
              <ShieldCheck className="w-4 h-4" /> Chủ trọ
            </button>
            <button
              onClick={() => setRole('tenant')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition ${role === 'tenant' ? 'bg-emerald-600 text-white shadow' : 'text-slate-600 dark:text-slate-300'}`}
            >
              <UserCheck className="w-4 h-4" /> Người thuê (P.202)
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
                <p className="text-2xl font-bold mt-1 text-emerald-600">{Math.round((rooms.filter(r => r.status === 'occupied').length / rooms.length) * 100)}%</p>
              </div>
              <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <p className="text-xs text-slate-500">Lịch hẹn chờ duyệt</p>
                <p className="text-2xl font-bold mt-1 text-amber-500">{appointments.filter(a => a.status === 'pending').length}</p>
              </div>
              <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <p className="text-xs text-slate-500">Doanh thu dự kiến T12</p>
                <p className="text-2xl font-bold mt-1 text-blue-600">12.450.000 đ</p>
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
                            onChange={(e) => setRooms(rooms.map(rm => rm.id === r.id ? { ...rm, status: e.target.value } : rm))}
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
                          onClick={() => setAppointments(appointments.map(a => a.id === app.id ? { ...a, status: 'confirmed' } : a))}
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
                      <select value={meterForm.roomId} onChange={e => setMeterForm({ ...meterForm, roomId: e.target.value })} className="w-full p-2 rounded border dark:bg-slate-800 dark:border-slate-700">
                        {rooms.filter(r => r.status === 'occupied').map(r => <option key={r.id} value={r.id}>{r.id} - {r.tenant}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs mb-1">Kỳ hóa đơn</label>
                      <input type="text" value={meterForm.month} onChange={e => setMeterForm({ ...meterForm, month: e.target.value })} className="w-full p-2 rounded border dark:bg-slate-800 dark:border-slate-700" />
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
                        onClick={() => setInvoices(invoices.map(i => i.id === inv.id ? { ...i, status: i.status === 'paid' ? 'unpaid' : 'paid' } : i))}
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${inv.status === 'paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}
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
                      onChange={e => setTickets(tickets.map(t => t.id === tk.id ? { ...t, status: e.target.value } : t))}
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
                <h2 className="text-xl font-bold mt-2">Phòng P.202 — Khách thuê: Nguyễn Văn Đức</h2>
                <p className="text-sm text-slate-500">Thời hạn: 01/09/2026 – 01/09/2027 • Tiền cọc: 3.500.000 đ</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-500">Đơn giá dịch vụ</p>
                <p className="text-sm font-medium">Điện: 3.500đ/kWh • Nước: 20.000đ/m³</p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h3 className="font-bold text-base flex items-center gap-2"><FileText className="w-4 h-4 text-emerald-600" /> Hóa đơn tiền trọ của bạn</h3>
                {invoices.filter(i => i.roomId === 'P.202').map(inv => (
                  <div key={inv.id} className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="font-bold">Tháng {inv.month} ({inv.id})</span>
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${inv.status === 'paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                        {inv.status === 'paid' ? 'Đã thanh toán' : 'Chờ thanh toán'}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 space-y-1">
                      <p>Tiền phòng: {inv.roomPrice.toLocaleString('vi-VN')} đ</p>
                      <p>Điện ({inv.newElec - inv.oldElec} kWh): {((inv.newElec - inv.oldElec) * 3500).toLocaleString('vi-VN')} đ</p>
                      <p>Nước ({inv.newWater - inv.oldWater} m³): {((inv.newWater - inv.oldWater) * 20000).toLocaleString('vi-VN')} đ</p>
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
                    <input type="checkbox" checked={ticketForm.hasImage} onChange={e => setTicketForm({ ...ticketForm, hasImage: e.target.checked })} />
                    <Camera className="w-4 h-4" /> Đính kèm ảnh chụp hiện trường
                  </label>
                  <button type="submit" className="w-full py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-semibold text-sm">
                    Gửi yêu cầu ngay
                  </button>
                </form>

                <div className="space-y-2">
                  <h4 className="text-sm font-bold">Lịch sử yêu cầu phòng P.202</h4>
                  {tickets.filter(t => t.roomId === 'P.202').map(t => (
                    <div key={t.id} className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex justify-between items-center text-xs">
                      <div>
                        <p className="font-bold">{t.title}</p>
                        <p className="text-slate-500">{t.date} {t.hasImage && '• Có ảnh đính kèm'}</p>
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
              <p><strong>Tiền điện ({selectedReceipt.newElec - selectedReceipt.oldElec} kWh):</strong> {((selectedReceipt.newElec - selectedReceipt.oldElec) * 3500).toLocaleString('vi-VN')} đ</p>
              <p><strong>Tiền nước ({selectedReceipt.newWater - selectedReceipt.oldWater} m³):</strong> {((selectedReceipt.newWater - selectedReceipt.oldWater) * 20000).toLocaleString('vi-VN')} đ</p>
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