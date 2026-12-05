import React, { useMemo, useState } from 'react';
import {
  Building2, DoorOpen, FileText, LayoutDashboard, Plus, ReceiptText,
  ShieldCheck, Trash2, Wrench, Pencil, X, CheckCircle2, AlertTriangle
} from 'lucide-react';
import { apiFetch, formatVND, SERVER_URL } from '../../api/client';

const localDate = () => new Date().toLocaleDateString('sv-SE');
const localMonth = () => localDate().slice(0, 7);
const emptyBuilding = { name: '', address: '', electricPrice: '3800', waterPrice: '25000', serviceFee: '120000' };
const emptyRoom = { building: '', code: '', price: '', area: '', description: '', amenities: 'Điều hòa, Nóng lạnh, Wifi', status: 'vacant' };
const nextYear = () => {
  const date = new Date();
  date.setFullYear(date.getFullYear() + 1);
  return date.toLocaleDateString('sv-SE');
};

function Status({ value }) {
  const labels = { active: 'Đang hiệu lực', terminated: 'Đã kết thúc', vacant: 'Còn trống', available: 'Còn trống', occupied: 'Đang thuê', maintenance: 'Đang sửa', paid: 'Đã thu', unpaid: 'Chưa thu', pending: 'Mới', contacted: 'Đã liên hệ', new: 'Mới', in_progress: 'Đang xử lý', done: 'Xong' };
  const tones = { active: 'bg-emerald-100 text-emerald-800', vacant: 'bg-emerald-100 text-emerald-800', available: 'bg-emerald-100 text-emerald-800', paid: 'bg-emerald-100 text-emerald-800', done: 'bg-emerald-100 text-emerald-800', occupied: 'bg-slate-200 text-slate-800', terminated: 'bg-slate-200 text-slate-700', unpaid: 'bg-rose-100 text-rose-800', maintenance: 'bg-amber-100 text-amber-800', pending: 'bg-amber-100 text-amber-800', new: 'bg-amber-100 text-amber-800', contacted: 'bg-blue-100 text-blue-800', in_progress: 'bg-blue-100 text-blue-800' };
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${tones[value] || 'bg-slate-100 text-slate-700'}`}>{labels[value] || value}</span>;
}

function Field({ label, children, className = '' }) {
  return <label className={`block space-y-1 text-sm ${className}`}><span className="text-xs font-medium text-slate-600 dark:text-slate-300">{label}</span>{children}</label>;
}

const inputClass = 'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100';
const cardClass = 'rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900';
const primaryClass = 'inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50';

export default function LandlordWorkspace({
  rooms, buildings, contracts, tenants, appointments, invoices, tickets, revenue, debts,
  onRefresh, onPaid, onLeadStatus, onRepairStatus
}) {
  const [tab, setTab] = useState('dashboard');
  const [notice, setNotice] = useState(null);
  const [busy, setBusy] = useState(false);
  const [buildingForm, setBuildingForm] = useState(emptyBuilding);
  const [editingBuilding, setEditingBuilding] = useState('');
  const [roomForm, setRoomForm] = useState(emptyRoom);
  const [editingRoom, setEditingRoom] = useState('');
  const [contractForm, setContractForm] = useState({ room: '', tenant: '', startDate: localDate(), endDate: nextYear(), deposit: '' });
  const [billingMonth, setBillingMonth] = useState(localMonth());
  const [meterRows, setMeterRows] = useState({});
  const [rowErrors, setRowErrors] = useState({});

  const vacantRooms = rooms.filter((room) => room.status === 'available');
  const occupiedRooms = rooms.filter((room) => room.status === 'occupied');
  const unpaidTotal = debts.reduce((sum, item) => sum + Number(item.total || 0), 0);
  const maxRevenue = Math.max(1, ...(revenue?.monthly || []).map((item) => Number(item.total || 0)));
  const tabs = [
    { id: 'dashboard', label: 'Tổng quan', icon: LayoutDashboard },
    { id: 'buildings', label: 'Dãy trọ', icon: Building2 },
    { id: 'rooms', label: 'Phòng', icon: DoorOpen },
    { id: 'contracts', label: 'Hợp đồng', icon: FileText },
    { id: 'billing', label: 'Điện nước & hóa đơn', icon: ReceiptText },
    { id: 'leads', label: `Khách hỏi thuê (${appointments.length})`, icon: ShieldCheck },
    { id: 'repairs', label: `Sửa chữa (${tickets.length})`, icon: Wrench }
  ];

  async function perform(action, success) {
    setBusy(true);
    setNotice(null);
    try {
      await action();
      await onRefresh();
      if (success) setNotice({ tone: 'success', text: success });
      return true;
    } catch (error) {
      setNotice({ tone: 'error', text: error.message || 'Không thể hoàn tất thao tác.' });
      return false;
    } finally { setBusy(false); }
  }

  async function saveBuilding(event) {
    event.preventDefault();
    const payload = {
      ...buildingForm,
      electricPrice: Number(buildingForm.electricPrice),
      waterPrice: Number(buildingForm.waterPrice),
      serviceFee: Number(buildingForm.serviceFee)
    };
    const saved = await perform(() => apiFetch(editingBuilding ? `/buildings/${editingBuilding}` : '/buildings', {
      method: editingBuilding ? 'PUT' : 'POST', body: JSON.stringify(payload)
    }), editingBuilding ? 'Đã cập nhật dãy trọ.' : 'Đã tạo dãy trọ.');
    if (saved) { setBuildingForm(emptyBuilding); setEditingBuilding(''); }
  }

  function editBuilding(building) {
    setEditingBuilding(building._id);
    setBuildingForm({ name: building.name, address: building.address, electricPrice: String(building.electricPrice), waterPrice: String(building.waterPrice), serviceFee: String(building.serviceFee) });
    setNotice(null);
  }

  async function deleteBuilding(building) {
    await perform(() => apiFetch(`/buildings/${building._id}`, { method: 'DELETE' }), `Đã xóa ${building.name}.`);
  }

  async function saveRoom(event) {
    event.preventDefault();
    const payload = {
      building: roomForm.building || buildings[0]?._id,
      code: roomForm.code.trim(), price: Number(roomForm.price), area: Number(roomForm.area),
      description: roomForm.description.trim(),
      amenities: roomForm.amenities.split(',').map((value) => value.trim()).filter(Boolean),
      status: roomForm.status
    };
    const saved = await perform(() => apiFetch(editingRoom ? `/rooms/${editingRoom}` : '/rooms', {
      method: editingRoom ? 'PUT' : 'POST', body: JSON.stringify(payload)
    }), editingRoom ? 'Đã cập nhật phòng.' : 'Đã thêm phòng.');
    if (saved) { setRoomForm({ ...emptyRoom, building: buildings[0]?._id || '' }); setEditingRoom(''); }
  }

  function editRoom(room) {
    setEditingRoom(room.apiId);
    setRoomForm({
      building: room.buildingId, code: room.id, price: String(room.price), area: String(room.area),
      description: room.description || '', amenities: (room.amenities || []).join(', '),
      status: room.status === 'available' ? 'vacant' : room.status
    });
    setNotice(null);
  }

  async function deleteRoom(room) {
    await perform(() => apiFetch(`/rooms/${room.apiId}`, { method: 'DELETE' }), `Đã xóa phòng ${room.id}.`);
  }

  async function changeRoomStatus(room, status) {
    await perform(() => apiFetch(`/rooms/${room.apiId}`, { method: 'PUT', body: JSON.stringify({ status }) }), `Đã cập nhật trạng thái phòng ${room.id}.`);
  }

  async function createContract(event) {
    event.preventDefault();
    const room = vacantRooms.find((item) => item.apiId === (contractForm.room || vacantRooms[0]?.apiId));
    if (!room) { setNotice({ tone: 'error', text: 'Cần có phòng trống trước khi tạo hợp đồng.' }); return; }
    const saved = await perform(() => apiFetch('/contracts', {
      method: 'POST',
      body: JSON.stringify({ ...contractForm, room: room.apiId, tenant: contractForm.tenant || tenants[0]?._id, deposit: Number(contractForm.deposit || room.price) })
    }), `Đã tạo hợp đồng cho phòng ${room.id}; trạng thái phòng tự chuyển sang đang thuê.`);
    if (saved) setContractForm((form) => ({ ...form, room: '', tenant: '', deposit: '', startDate: localDate(), endDate: nextYear() }));
  }

  function defaultMeter(room) {
    const prior = invoices.filter((invoice) => invoice.roomApiId === room.apiId && invoice.monthKey < billingMonth).sort((a, b) => b.monthKey.localeCompare(a.monthKey))[0];
    const oldElectric = prior?.newElec || 0;
    const oldWater = prior?.newWater || 0;
    return { oldElectric, oldWater, newElectric: oldElectric + 100, newWater: oldWater + 10 };
  }

  function meterFor(room) { return meterRows[room.apiId] || defaultMeter(room); }

  function updateMeter(room, patch) {
    const base = meterFor(room);
    setMeterRows((current) => ({ ...current, [room.apiId]: { ...(current[room.apiId] || base), ...patch } }));
    setRowErrors((current) => ({ ...current, [room.apiId]: '' }));
  }

  function clientMeterError(room) {
    const row = meterFor(room);
    if (row.newElectric === '' || row.newElectric === null || row.newElectric === undefined) return 'Nhập chỉ số điện mới.';
    if (row.newWater === '' || row.newWater === null || row.newWater === undefined) return 'Nhập chỉ số nước mới.';
    if (!Number.isFinite(Number(row.newElectric)) || Number(row.newElectric) < row.oldElectric) return 'Chỉ số điện mới phải lớn hơn hoặc bằng chỉ số cũ.';
    if (!Number.isFinite(Number(row.newWater)) || Number(row.newWater) < row.oldWater) return 'Chỉ số nước mới phải lớn hơn hoặc bằng chỉ số cũ.';
    return '';
  }

  async function createInvoices(event) {
    event.preventDefault();
    const errors = Object.fromEntries(occupiedRooms.map((room) => [room.apiId, clientMeterError(room)]).filter(([, message]) => message));
    if (Object.keys(errors).length) { setRowErrors(errors); setNotice({ tone: 'error', text: 'Hãy sửa các dòng có chỉ số không hợp lệ rồi phát hành lại.' }); return; }
    setBusy(true);
    setNotice(null);
    setRowErrors({});
    try {
      const result = await apiFetch('/invoices/bulk', {
        method: 'POST',
        body: JSON.stringify({
          month: billingMonth,
          rows: occupiedRooms.map((room) => ({ roomId: room.apiId, ...meterFor(room) }))
        })
      });
      setRowErrors(result.rowErrors || {});
      setNotice({ tone: Object.keys(result.rowErrors || {}).length ? 'error' : 'success', text: result.message });
      await onRefresh();
    } catch (error) {
      setRowErrors(error.data?.rowErrors || {});
      setNotice({ tone: 'error', text: error.data?.message || error.message });
    } finally { setBusy(false); }
  }

  const activeContracts = contracts.filter((contract) => contract.status === 'active');
  const revenueMonths = useMemo(() => revenue?.monthly || [], [revenue]);

  return <div className="space-y-6">
    {notice && <div role="status" className={`flex items-start gap-2 rounded-xl border px-4 py-3 text-sm ${notice.tone === 'success' ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-rose-200 bg-rose-50 text-rose-800'}`}><span>{notice.tone === 'success' ? <CheckCircle2 className="mt-0.5 h-4 w-4" /> : <AlertTriangle className="mt-0.5 h-4 w-4" />}</span><span>{notice.text}</span><button className="ml-auto" onClick={() => setNotice(null)} aria-label="Đóng thông báo"><X className="h-4 w-4" /></button></div>}

    <div className="flex gap-2 overflow-x-auto border-b border-slate-200 pb-3 dark:border-slate-800">
      {tabs.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => setTab(id)} className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${tab === id ? 'bg-emerald-600 text-white' : 'border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'}`}><Icon className="h-4 w-4" />{label}</button>)}
    </div>

    {tab === 'dashboard' && <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {[
          ['Dãy trọ', buildings.length, 'đang quản lý'],
          ['Tổng số phòng', rooms.length, 'trên các dãy'],
          ['Phòng trống', vacantRooms.length, 'có thể nhận thuê'],
          ['Doanh thu đã thu', formatVND(revenue?.total), `năm ${revenue?.year || new Date().getFullYear()}`],
          ['Công nợ', formatVND(unpaidTotal), `${debts.length} hóa đơn chưa thu`]
        ].map(([label, value, note]) => <div key={label} className={`${cardClass} p-4`}><p className="text-xs text-slate-500">{label}</p><p className="mt-1 text-lg font-bold text-slate-900 dark:text-slate-100">{value}</p><p className="mt-1 text-xs text-slate-500">{note}</p></div>)}
      </div>
      <div className="grid gap-5 xl:grid-cols-[1.2fr_1fr]">
        <section className={cardClass}>
          <div className="flex items-center justify-between"><div><p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">Thống kê MongoDB Aggregation</p><h2 className="mt-1 text-lg font-bold">Doanh thu theo tháng</h2></div><span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">{revenue?.year || new Date().getFullYear()}</span></div>
          <div className="mt-5 grid h-48 grid-cols-12 items-end gap-2">{revenueMonths.map((item) => <div key={item.month} className="flex h-full flex-col items-center justify-end gap-2"><div className="flex h-full w-full items-end rounded-md bg-slate-100 dark:bg-slate-800"><div className="w-full rounded-md bg-emerald-500" style={{ height: `${item.total ? Math.max(5, (item.total / maxRevenue) * 100) : 2}%` }} title={formatVND(item.total)} /></div><span className="text-[10px] text-slate-500">{item.month}</span></div>)}</div>
          <p className="mt-2 text-xs text-slate-500">Chỉ cộng hóa đơn đã đánh dấu thu tiền.</p>
        </section>
        <section className={cardClass}>
          <div className="flex items-center justify-between"><div><p className="text-xs font-semibold uppercase tracking-wide text-amber-700">Cần theo dõi</p><h2 className="mt-1 text-lg font-bold">Phòng còn nợ</h2></div><span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">{debts.length}</span></div>
          {debts.length ? <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">{debts.map((debt, index) => <div key={`${debt.roomCode}-${debt.month}-${index}`} className="flex flex-wrap items-center justify-between gap-2 py-3"><div><p className="font-semibold">Phòng {debt.roomCode} · {debt.tenantName}</p><p className="text-xs text-slate-500">Kỳ {debt.month}{debt.tenantPhone ? ` · ${debt.tenantPhone}` : ''}</p></div><strong className="text-rose-700">{formatVND(debt.total)}</strong></div>)}</div> : <p className="mt-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">Hiện không có hóa đơn chưa thu.</p>}
        </section>
      </div>
    </div>}

    {tab === 'buildings' && <div className="grid gap-5 xl:grid-cols-[minmax(300px,0.8fr)_1.2fr]">
      <form onSubmit={saveBuilding} className={`${cardClass} space-y-4`}>
        <div><p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">{editingBuilding ? 'Chỉnh sửa dãy' : 'Thêm địa điểm'}</p><h2 className="mt-1 text-lg font-bold">{editingBuilding ? 'Cập nhật dãy trọ' : 'Tạo dãy trọ mới'}</h2></div>
        <Field label="Tên dãy trọ"><input required maxLength="100" className={inputClass} value={buildingForm.name} onChange={(event) => setBuildingForm({ ...buildingForm, name: event.target.value })} /></Field>
        <Field label="Địa chỉ"><input required maxLength="200" className={inputClass} value={buildingForm.address} onChange={(event) => setBuildingForm({ ...buildingForm, address: event.target.value })} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Giá điện (đ/kWh)"><input required min="0" type="number" className={inputClass} value={buildingForm.electricPrice} onChange={(event) => setBuildingForm({ ...buildingForm, electricPrice: event.target.value })} /></Field>
          <Field label="Giá nước (đ/m³)"><input required min="0" type="number" className={inputClass} value={buildingForm.waterPrice} onChange={(event) => setBuildingForm({ ...buildingForm, waterPrice: event.target.value })} /></Field>
        </div>
        <Field label="Phí dịch vụ (đ/tháng)"><input required min="0" type="number" className={inputClass} value={buildingForm.serviceFee} onChange={(event) => setBuildingForm({ ...buildingForm, serviceFee: event.target.value })} /></Field>
        <div className="flex gap-2"><button disabled={busy} className={primaryClass}><Plus className="h-4 w-4" />{editingBuilding ? 'Lưu thay đổi' : 'Thêm dãy trọ'}</button>{editingBuilding && <button type="button" onClick={() => { setEditingBuilding(''); setBuildingForm(emptyBuilding); }} className="rounded-lg border px-4 py-2 text-sm">Hủy</button>}</div>
      </form>
      <section className={`${cardClass} overflow-x-auto`}>
        <div className="mb-4"><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Địa điểm đang quản lý</p><h2 className="mt-1 text-lg font-bold">{buildings.length} dãy trọ</h2></div>
        <table className="w-full min-w-[600px] text-left text-sm"><thead className="text-xs text-slate-500"><tr><th className="p-3">Dãy trọ</th><th className="p-3">Phòng</th><th className="p-3">Điện / nước</th><th className="p-3">Thao tác</th></tr></thead><tbody className="divide-y divide-slate-100 dark:divide-slate-800">{buildings.map((building) => <tr key={building._id}><td className="p-3"><strong>{building.name}</strong><p className="mt-1 text-xs text-slate-500">{building.address}</p></td><td className="p-3">{rooms.filter((room) => room.buildingId === building._id).length}</td><td className="p-3 text-xs">{formatVND(building.electricPrice)}/kWh<br />{formatVND(building.waterPrice)}/m³<br />Phí: {formatVND(building.serviceFee)}</td><td className="p-3"><div className="flex gap-2"><button title="Sửa dãy" onClick={() => editBuilding(building)} className="rounded-lg border p-2"><Pencil className="h-4 w-4" /></button><button title="Xóa dãy" onClick={() => deleteBuilding(building)} disabled={busy || rooms.some((room) => room.buildingId === building._id)} className="rounded-lg border p-2 text-rose-700 disabled:opacity-40"><Trash2 className="h-4 w-4" /></button></div></td></tr>)}</tbody></table>
      </section>
    </div>}

    {tab === 'rooms' && <div className="space-y-5">
      <form onSubmit={saveRoom} className={`${cardClass} space-y-4`}>
        <div className="flex items-center justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">{editingRoom ? 'Sửa thông tin phòng' : 'Tạo phòng mới'}</p><h2 className="mt-1 text-lg font-bold">Quản lý giá thuê, diện tích và trạng thái</h2></div>{editingRoom && <button type="button" onClick={() => { setEditingRoom(''); setRoomForm(emptyRoom); }} className="rounded-lg border p-2" aria-label="Hủy sửa"><X className="h-4 w-4" /></button>}</div>
        {!buildings.length && <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">Hãy tạo dãy trọ trước khi thêm phòng.</p>}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Dãy trọ"><select required className={inputClass} value={roomForm.building || buildings[0]?._id || ''} onChange={(event) => setRoomForm({ ...roomForm, building: event.target.value })} disabled={Boolean(editingRoom && rooms.find((room) => room.apiId === editingRoom)?.status === 'occupied')}>{buildings.map((building) => <option key={building._id} value={building._id}>{building.name}</option>)}</select></Field>
          <Field label="Mã phòng"><input required maxLength="40" className={inputClass} value={roomForm.code} onChange={(event) => setRoomForm({ ...roomForm, code: event.target.value })} /></Field>
          <Field label="Giá thuê / tháng (đ)"><input required min="0" type="number" className={inputClass} value={roomForm.price} onChange={(event) => setRoomForm({ ...roomForm, price: event.target.value })} /></Field>
          <Field label="Diện tích (m²)"><input required min="1" step="0.1" type="number" className={inputClass} value={roomForm.area} onChange={(event) => setRoomForm({ ...roomForm, area: event.target.value })} /></Field>
          <Field label="Trạng thái"><select className={inputClass} value={roomForm.status} disabled={Boolean(editingRoom && rooms.find((room) => room.apiId === editingRoom)?.status === 'occupied')} onChange={(event) => setRoomForm({ ...roomForm, status: event.target.value })}><option value="vacant">Trống</option><option value="maintenance">Đang sửa</option>{roomForm.status === 'occupied' && <option value="occupied">Đang thuê</option>}</select></Field>
          <Field label="Tiện ích (phân cách bằng dấu phẩy)"><input className={inputClass} value={roomForm.amenities} onChange={(event) => setRoomForm({ ...roomForm, amenities: event.target.value })} /></Field>
          <Field label="Mô tả" className="sm:col-span-2 lg:col-span-3"><textarea rows="2" className={inputClass} value={roomForm.description} onChange={(event) => setRoomForm({ ...roomForm, description: event.target.value })} /></Field>
        </div>
        <button disabled={busy || !buildings.length} className={primaryClass}><Plus className="h-4 w-4" />{editingRoom ? 'Lưu thông tin phòng' : 'Thêm phòng'}</button>
      </form>
      <section className={`${cardClass} overflow-x-auto`}><table className="w-full min-w-[760px] text-left text-sm"><thead className="text-xs text-slate-500"><tr><th className="p-3">Phòng / dãy</th><th className="p-3">Diện tích</th><th className="p-3">Giá thuê</th><th className="p-3">Người thuê</th><th className="p-3">Trạng thái</th><th className="p-3">Thao tác</th></tr></thead><tbody className="divide-y divide-slate-100 dark:divide-slate-800">{rooms.map((room) => <tr key={room.apiId}><td className="p-3"><strong>{room.id}</strong><p className="text-xs text-slate-500">{room.buildingName}</p></td><td className="p-3">{room.area} m²</td><td className="p-3">{formatVND(room.price)}</td><td className="p-3">{room.tenant || '—'}</td><td className="p-3">{room.status === 'occupied' ? <Status value="occupied" /> : <select aria-label={`Trạng thái phòng ${room.id}`} className={inputClass + ' max-w-36 py-1'} value={room.status === 'available' ? 'vacant' : room.status} onChange={(event) => changeRoomStatus(room, event.target.value)}><option value="vacant">Trống</option><option value="maintenance">Đang sửa</option></select>}</td><td className="p-3"><div className="flex gap-2"><button onClick={() => editRoom(room)} className="rounded-lg border p-2" aria-label={`Sửa phòng ${room.id}`}><Pencil className="h-4 w-4" /></button><button onClick={() => deleteRoom(room)} disabled={busy || room.status === 'occupied'} className="rounded-lg border p-2 text-rose-700 disabled:opacity-40" aria-label={`Xóa phòng ${room.id}`}><Trash2 className="h-4 w-4" /></button></div></td></tr>)}</tbody></table></section>
    </div>}

    {tab === 'contracts' && <div className="space-y-5">
      <form onSubmit={createContract} className={`${cardClass} space-y-4`}>
        <div><p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">Thuê phòng</p><h2 className="mt-1 text-lg font-bold">Tạo hợp đồng và gán người thuê</h2><p className="mt-1 text-xs text-slate-500">Khi lưu thành công, phòng tự chuyển từ trống sang đang thuê.</p></div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <Field label="Phòng trống"><select required className={inputClass} value={contractForm.room || vacantRooms[0]?.apiId || ''} onChange={(event) => setContractForm({ ...contractForm, room: event.target.value })}>{vacantRooms.map((room) => <option key={room.apiId} value={room.apiId}>{room.id} · {formatVND(room.price)}</option>)}</select></Field>
          <Field label="Người thuê"><select required className={inputClass} value={contractForm.tenant || tenants[0]?._id || ''} onChange={(event) => setContractForm({ ...contractForm, tenant: event.target.value })}>{tenants.map((tenant) => <option key={tenant._id} value={tenant._id}>{tenant.name} · {tenant.email}</option>)}</select></Field>
          <Field label="Ngày bắt đầu"><input required type="date" className={inputClass} value={contractForm.startDate} onChange={(event) => setContractForm({ ...contractForm, startDate: event.target.value })} /></Field>
          <Field label="Ngày kết thúc"><input required type="date" min={contractForm.startDate} className={inputClass} value={contractForm.endDate} onChange={(event) => setContractForm({ ...contractForm, endDate: event.target.value })} /></Field>
          <Field label="Tiền cọc (đ)"><input required min="0" type="number" className={inputClass} value={contractForm.deposit === '' ? String(vacantRooms.find((room) => room.apiId === contractForm.room)?.price || vacantRooms[0]?.price || '') : contractForm.deposit} onChange={(event) => setContractForm({ ...contractForm, deposit: event.target.value })} /></Field>
        </div>
        <button disabled={busy || !vacantRooms.length || !tenants.length} className={primaryClass}><Plus className="h-4 w-4" />Tạo hợp đồng</button>
        {!vacantRooms.length && <p className="text-xs text-amber-700">Hiện không còn phòng trống.</p>}
        {!tenants.length && <p className="text-xs text-amber-700">Chưa có tài khoản người thuê để gán hợp đồng.</p>}
      </form>
      <section className={`${cardClass} overflow-x-auto`}><div className="mb-4"><h2 className="text-lg font-bold">Lịch sử hợp đồng · {contracts.length}</h2></div><table className="w-full min-w-[700px] text-left text-sm"><thead className="text-xs text-slate-500"><tr><th className="p-3">Phòng</th><th className="p-3">Người thuê</th><th className="p-3">Thời hạn</th><th className="p-3">Giá thuê / cọc</th><th className="p-3">Trạng thái</th><th className="p-3" /></tr></thead><tbody className="divide-y divide-slate-100 dark:divide-slate-800">{contracts.map((contract) => <tr key={contract._id}><td className="p-3"><strong>{contract.room?.code || '—'}</strong><p className="text-xs text-slate-500">{contract.room?.building?.name || ''}</p></td><td className="p-3">{contract.tenant?.name}<p className="text-xs text-slate-500">{contract.tenant?.phone}</p></td><td className="p-3">{new Date(contract.startDate).toLocaleDateString('vi-VN')} – {new Date(contract.endDate).toLocaleDateString('vi-VN')}</td><td className="p-3">{formatVND(contract.rentPrice)}<p className="text-xs text-slate-500">Cọc {formatVND(contract.deposit)}</p></td><td className="p-3"><Status value={contract.status} /></td><td className="p-3">{contract.status === 'active' && <button onClick={() => perform(() => apiFetch(`/contracts/${contract._id}/terminate`, { method: 'PATCH' }), `Đã kết thúc hợp đồng phòng ${contract.room?.code}; phòng tự chuyển về trống.`)} disabled={busy} className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700">Kết thúc hợp đồng</button>}</td></tr>)}</tbody></table></section>
    </div>}

    {tab === 'billing' && <div className="space-y-5">
      <form onSubmit={createInvoices} className={`${cardClass} space-y-4`}>
        <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">Chốt số cuối kỳ</p><h2 className="mt-1 text-lg font-bold">Bảng nhập điện nước cho tất cả phòng đang thuê</h2><p className="mt-1 text-xs text-slate-500">Server tính tiền và kiểm tra chỉ số; mỗi dòng lỗi được báo riêng.</p></div><Field label="Kỳ hóa đơn"><input type="month" required className={inputClass} value={billingMonth} onChange={(event) => { setBillingMonth(event.target.value); setMeterRows({}); setRowErrors({}); }} /></Field></div>
        {!occupiedRooms.length ? <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-600">Chưa có phòng đang thuê cần chốt chỉ số.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[900px] text-left text-sm"><thead className="bg-slate-50 text-xs text-slate-500 dark:bg-slate-800"><tr><th className="p-3">Phòng / khách</th><th className="p-3">Điện cũ</th><th className="p-3">Điện mới</th><th className="p-3">Nước cũ</th><th className="p-3">Nước mới</th><th className="p-3">Tạm tính</th></tr></thead><tbody className="divide-y divide-slate-100 dark:divide-slate-800">{occupiedRooms.map((room) => { const row = meterFor(room); const issued = invoices.some((invoice) => invoice.roomApiId === room.apiId && invoice.monthKey === billingMonth); const error = rowErrors[room.apiId] || (!issued ? clientMeterError(room) : ''); const building = buildings.find((item) => item._id === room.buildingId); const estimate = room.price + (Number(row.newElectric) - row.oldElectric) * Number(building?.electricPrice || 0) + (Number(row.newWater) - row.oldWater) * Number(building?.waterPrice || 0) + Number(building?.serviceFee || 0); return <React.Fragment key={room.apiId}><tr><td className="p-3"><strong>{room.id}</strong><p className="text-xs text-slate-500">{room.tenant || 'Đang thuê'}</p>{issued && <span className="text-xs font-semibold text-emerald-700">Đã có hóa đơn kỳ này</span>}</td><td className="p-3">{row.oldElectric.toLocaleString('vi-VN')}</td><td className="p-3"><input type="number" min={row.oldElectric} value={row.newElectric} disabled={issued} onChange={(event) => updateMeter(room, { newElectric: event.target.value })} aria-label={`Điện mới phòng ${room.id}`} className={inputClass + ' max-w-32'} /></td><td className="p-3">{row.oldWater.toLocaleString('vi-VN')}</td><td className="p-3"><input type="number" min={row.oldWater} value={row.newWater} disabled={issued} onChange={(event) => updateMeter(room, { newWater: event.target.value })} aria-label={`Nước mới phòng ${room.id}`} className={inputClass + ' max-w-32'} /></td><td className="p-3 font-semibold">{formatVND(estimate)}</td></tr>{error && <tr><td colSpan="6" className="px-3 pb-3 text-xs font-medium text-rose-700">{error}</td></tr>}</React.Fragment>; })}</tbody></table></div>}
        <button disabled={busy || !occupiedRooms.length} className={primaryClass}><ReceiptText className="h-4 w-4" />Phát hành hóa đơn hàng loạt</button>
      </form>
      <section className={`${cardClass} overflow-x-auto`}><div className="mb-4"><h2 className="text-lg font-bold">Hóa đơn và trạng thái thu tiền · {invoices.length}</h2></div><table className="w-full min-w-[800px] text-left text-sm"><thead className="text-xs text-slate-500"><tr><th className="p-3">Kỳ</th><th className="p-3">Phòng</th><th className="p-3">Chỉ số điện</th><th className="p-3">Chỉ số nước</th><th className="p-3">Tổng tiền</th><th className="p-3">Trạng thái</th><th className="p-3" /></tr></thead><tbody className="divide-y divide-slate-100 dark:divide-slate-800">{invoices.map((invoice) => <tr key={invoice.apiId}><td className="p-3">{invoice.month}</td><td className="p-3">{invoice.roomId}</td><td className="p-3">{invoice.oldElec} → {invoice.newElec}</td><td className="p-3">{invoice.oldWater} → {invoice.newWater}</td><td className="p-3 font-bold">{formatVND(invoice.total)}</td><td className="p-3"><Status value={invoice.status} /></td><td className="p-3">{invoice.status !== 'paid' && <button onClick={() => onPaid(invoice)} disabled={busy} className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white">Đánh dấu đã thu</button>}</td></tr>)}</tbody></table></section>
    </div>}

    {tab === 'leads' && <section className={`${cardClass} overflow-x-auto`}><h2 className="mb-4 text-lg font-bold">Thông tin khách để lại</h2><table className="w-full min-w-[650px] text-left text-sm"><thead className="text-xs text-slate-500"><tr><th className="p-3">Khách</th><th className="p-3">Phòng</th><th className="p-3">Lịch hẹn</th><th className="p-3">Trạng thái</th><th className="p-3" /></tr></thead><tbody className="divide-y divide-slate-100 dark:divide-slate-800">{appointments.map((lead) => <tr key={lead.id}><td className="p-3"><strong>{lead.name}</strong><p className="text-xs text-slate-500">{lead.phone}{lead.email ? ` · ${lead.email}` : ''}</p></td><td className="p-3">{lead.roomId}</td><td className="p-3">{lead.date} · {lead.time}</td><td className="p-3"><Status value={lead.status === 'pending' ? 'pending' : 'contacted'} /></td><td className="p-3">{lead.status === 'pending' && <button onClick={() => onLeadStatus(lead)} className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white">Đã liên hệ</button>}</td></tr>)}</tbody></table>{!appointments.length && <p className="py-6 text-center text-sm text-slate-500">Chưa có khách hỏi thuê.</p>}</section>}

    {tab === 'repairs' && <section className={`${cardClass} space-y-3`}><h2 className="text-lg font-bold">Yêu cầu sửa chữa · {tickets.length}</h2>{tickets.map((ticket) => <div key={ticket.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 p-4 dark:border-slate-800"><div><div className="flex flex-wrap items-center gap-2"><strong>Phòng {ticket.roomId}</strong><Status value={ticket.status === 'pending' ? 'new' : ticket.status} /></div><p className="mt-1 font-medium">{ticket.title}</p><p className="mt-1 text-xs text-slate-500">{ticket.desc} · {ticket.date}</p>{ticket.images.map((image) => <a key={image} href={`${SERVER_URL}${image}`} target="_blank" rel="noreferrer" className="mr-3 text-xs text-emerald-700 underline">Xem ảnh</a>)}</div><select aria-label={`Trạng thái yêu cầu ${ticket.title}`} className={inputClass + ' max-w-44'} value={ticket.status} onChange={(event) => onRepairStatus(ticket, event.target.value)}><option value="pending">Mới</option><option value="in_progress">Đang xử lý</option><option value="done">Xong</option></select></div>)}{!tickets.length && <p className="py-6 text-center text-sm text-slate-500">Chưa có yêu cầu sửa chữa.</p>}</section>}
  </div>;
}
