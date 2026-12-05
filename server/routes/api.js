const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const {
  User, Building, Room, Contract, Invoice, RepairRequest, Lead
} = require('../models');
const { protect, optionalAuth, allowRoles } = require('../middleware/auth');
const { uploadRepairImages } = require('../middleware/upload');

const router = express.Router();
const landlordOnly = [protect, allowRoles('landlord')];
const tenantOnly = [protect, allowRoles('tenant')];
const validId = (id) => mongoose.Types.ObjectId.isValid(id);
const signToken = (user) => jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
const userView = (user) => ({ _id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role });

async function ownedRoom(roomId, ownerId) {
  if (!validId(roomId)) return null;
  const room = await Room.findById(roomId).populate('building');
  return room && String(room.building.owner) === String(ownerId) ? room : null;
}

router.post('/auth/register', async (req, res, next) => {
  try {
    const { name, email, phone = '', password } = req.body;
    if (!name?.trim() || !email?.trim() || !password || String(password).length < 8) {
      return res.status(400).json({ message: 'Nhập họ tên, email và mật khẩu tối thiểu 8 ký tự.' });
    }
    const normalizedEmail = email.trim().toLowerCase();
    if (await User.exists({ email: normalizedEmail })) return res.status(409).json({ message: 'Email đã được sử dụng.' });
    const user = await User.create({ name: name.trim(), email: normalizedEmail, phone, passwordHash: await bcrypt.hash(password, 12), role: 'tenant' });
    return res.status(201).json({ token: signToken(user), user: userView(user) });
  } catch (error) { return next(error); }
});

router.post('/auth/login', async (req, res, next) => {
  try {
    const user = await User.findOne({ email: String(req.body.email || '').trim().toLowerCase() });
    if (!user || !(await bcrypt.compare(req.body.password || '', user.passwordHash))) {
      return res.status(401).json({ message: 'Email hoặc mật khẩu chưa đúng.' });
    }
    return res.json({ token: signToken(user), user: userView(user) });
  } catch (error) { return next(error); }
});

router.get('/auth/me', protect, (req, res) => res.json({ user: req.user }));
router.get('/users/tenants', ...landlordOnly, async (_req, res, next) => {
  try { return res.json(await User.find({ role: 'tenant' }).select('name email phone').sort({ name: 1 })); }
  catch (error) { return next(error); }
});

router.get('/buildings', ...landlordOnly, async (req, res, next) => {
  try { return res.json(await Building.find({ owner: req.user._id }).sort({ name: 1 })); }
  catch (error) { return next(error); }
});

router.post('/buildings', ...landlordOnly, async (req, res, next) => {
  try {
    const building = await Building.create({
      name: req.body.name, address: req.body.address,
      electricPrice: req.body.electricPrice, waterPrice: req.body.waterPrice,
      serviceFee: req.body.serviceFee, owner: req.user._id
    });
    return res.status(201).json(building);
  } catch (error) { return next(error); }
});

router.put('/buildings/:id', ...landlordOnly, async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ message: 'Mã dãy trọ không hợp lệ.' });
    const building = await Building.findOne({ _id: req.params.id, owner: req.user._id });
    if (!building) return res.status(404).json({ message: 'Không tìm thấy dãy trọ của bạn.' });
    for (const field of ['name', 'address', 'electricPrice', 'waterPrice', 'serviceFee']) {
      if (req.body[field] !== undefined) building[field] = req.body[field];
    }
    await building.save();
    return res.json(building);
  } catch (error) { return next(error); }
});

router.delete('/buildings/:id', ...landlordOnly, async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ message: 'Mã dãy trọ không hợp lệ.' });
    const building = await Building.findOne({ _id: req.params.id, owner: req.user._id });
    if (!building) return res.status(404).json({ message: 'Không tìm thấy dãy trọ của bạn.' });
    if (await Room.exists({ building: building._id })) return res.status(409).json({ message: 'Hãy chuyển hoặc xóa hết phòng trước khi xóa dãy trọ.' });
    await building.deleteOne();
    return res.json({ message: 'Đã xóa dãy trọ.' });
  } catch (error) { return next(error); }
});

router.get('/rooms', optionalAuth, async (req, res, next) => {
  try {
    const { status, building, minPrice, maxPrice, minArea, search } = req.query;
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 8));
    const filter = {};
    if (!req.user) {
      filter.status = 'vacant';
    } else if (req.user.role === 'landlord') {
      const ownedBuildings = await Building.find({ owner: req.user._id }).distinct('_id');
      filter.building = { $in: building && validId(building) ? ownedBuildings.filter((id) => String(id) === String(building)) : ownedBuildings };
      if (status && ['vacant', 'occupied', 'maintenance'].includes(status)) filter.status = status;
    } else {
      filter._id = { $in: await Contract.distinct('room', { tenant: req.user._id, status: 'active' }) };
    }
    if (minPrice || maxPrice) {
      filter.price = {};
      if (Number.isFinite(Number(minPrice))) filter.price.$gte = Number(minPrice);
      if (Number.isFinite(Number(maxPrice))) filter.price.$lte = Number(maxPrice);
    }
    if (Number.isFinite(Number(minArea)) && Number(minArea) > 0) filter.area = { $gte: Number(minArea) };
    if (search?.trim()) filter.$or = [
      { code: { $regex: search.trim().slice(0, 60), $options: 'i' } },
      { description: { $regex: search.trim().slice(0, 60), $options: 'i' } }
    ];
    const [items, total] = await Promise.all([
      Room.find(filter).populate('building', 'name address electricPrice waterPrice serviceFee').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      Room.countDocuments(filter)
    ]);
    return res.json({ items, total, page, totalPages: Math.max(1, Math.ceil(total / limit)) });
  } catch (error) { return next(error); }
});

router.get('/rooms/:id', optionalAuth, async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ message: 'Mã phòng không hợp lệ.' });
    const room = await Room.findById(req.params.id).populate('building', 'name address electricPrice waterPrice serviceFee');
    if (!room) return res.status(404).json({ message: 'Không tìm thấy phòng.' });
    if (!req.user && room.status !== 'vacant') return res.status(404).json({ message: 'Phòng hiện không được công khai.' });
    if (req.user?.role === 'landlord' && !(await Building.exists({ _id: room.building._id, owner: req.user._id }))) return res.status(404).json({ message: 'Không tìm thấy phòng của bạn.' });
    if (req.user?.role === 'tenant' && !(await Contract.exists({ room: room._id, tenant: req.user._id, status: 'active' }))) return res.status(403).json({ message: 'Bạn không có quyền xem phòng này.' });
    return res.json(room);
  } catch (error) { return next(error); }
});

router.post('/rooms', ...landlordOnly, async (req, res, next) => {
  try {
    if (req.body.status && !['vacant', 'maintenance'].includes(req.body.status)) return res.status(400).json({ message: 'Phòng mới chỉ có thể để trống hoặc đang sửa.' });
    const building = await Building.findOne({ _id: req.body.building, owner: req.user._id });
    if (!building) return res.status(404).json({ message: 'Không tìm thấy dãy trọ của bạn.' });
    const room = await Room.create({
      building: building._id, code: req.body.code, price: req.body.price, area: req.body.area,
      description: req.body.description || '', amenities: req.body.amenities || [], status: req.body.status || 'vacant'
    });
    return res.status(201).json(room);
  } catch (error) { return next(error); }
});

router.put('/rooms/:id', ...landlordOnly, async (req, res, next) => {
  try {
    const room = await ownedRoom(req.params.id, req.user._id);
    if (!room) return res.status(404).json({ message: 'Không tìm thấy phòng của bạn.' });
    const activeContract = await Contract.exists({ room: room._id, status: 'active' });
    if (req.body.status !== undefined) {
      if (!['vacant', 'occupied', 'maintenance'].includes(req.body.status)) return res.status(400).json({ message: 'Trạng thái phòng không hợp lệ.' });
      if (activeContract && req.body.status !== 'occupied') return res.status(409).json({ message: 'Phòng còn hợp đồng hiệu lực; hãy kết thúc hợp đồng trước khi đổi trạng thái.' });
      if (!activeContract && req.body.status === 'occupied') return res.status(409).json({ message: 'Hãy tạo hợp đồng để chuyển phòng sang trạng thái đang thuê.' });
    }
    const fields = ['code', 'price', 'area', 'description', 'amenities', 'status'];
    fields.forEach((field) => { if (req.body[field] !== undefined) room[field] = req.body[field]; });
    if (req.body.building !== undefined) {
      if (activeContract) return res.status(409).json({ message: 'Không thể chuyển dãy khi phòng còn hợp đồng hiệu lực.' });
      const building = await Building.findOne({ _id: req.body.building, owner: req.user._id });
      if (!building) return res.status(404).json({ message: 'Không tìm thấy dãy trọ của bạn.' });
      room.building = building._id;
    }
    await room.save();
    return res.json(room);
  } catch (error) { return next(error); }
});

router.delete('/rooms/:id', ...landlordOnly, async (req, res, next) => {
  try {
    const room = await ownedRoom(req.params.id, req.user._id);
    if (!room) return res.status(404).json({ message: 'Không tìm thấy phòng của bạn.' });
    if (await Contract.exists({ room: room._id, status: 'active' })) return res.status(409).json({ message: 'Kết thúc hợp đồng trước khi xóa phòng.' });
    if (await Invoice.exists({ room: room._id }) || await RepairRequest.exists({ room: room._id }) || await Lead.exists({ room: room._id })) {
      return res.status(409).json({ message: 'Phòng có lịch sử hóa đơn, khách hỏi thuê hoặc sửa chữa nên không thể xóa.' });
    }
    await room.deleteOne();
    return res.json({ message: 'Đã xóa phòng.' });
  } catch (error) { return next(error); }
});

router.get('/contracts', protect, async (req, res, next) => {
  try {
    let filter;
    if (req.user.role === 'tenant') filter = { tenant: req.user._id };
    else {
      const buildings = await Building.find({ owner: req.user._id }).distinct('_id');
      const rooms = await Room.find({ building: { $in: buildings } }).distinct('_id');
      filter = { room: { $in: rooms } };
    }
    return res.json(await Contract.find(filter).populate('tenant', 'name email phone').populate({ path: 'room', populate: { path: 'building', select: 'name address owner' } }).sort({ createdAt: -1 }));
  } catch (error) { return next(error); }
});

router.post('/contracts', ...landlordOnly, async (req, res, next) => {
  try {
    const room = await ownedRoom(req.body.room, req.user._id);
    if (!room) return res.status(404).json({ message: 'Không tìm thấy phòng của bạn.' });
    if (room.status !== 'vacant' || await Contract.exists({ room: room._id, status: 'active' })) {
      return res.status(409).json({ message: 'Phòng phải đang trống và không có hợp đồng hiệu lực.' });
    }
    if (!validId(req.body.tenant) || !(await User.exists({ _id: req.body.tenant, role: 'tenant' }))) {
      return res.status(400).json({ message: 'Chọn người thuê hợp lệ.' });
    }
    const startDate = new Date(req.body.startDate);
    const endDate = new Date(req.body.endDate);
    const deposit = Number(req.body.deposit);
    if (!Number.isFinite(startDate.getTime()) || !Number.isFinite(endDate.getTime()) || startDate >= endDate || !Number.isFinite(deposit) || deposit < 0) {
      return res.status(400).json({ message: 'Ngày hợp đồng hoặc tiền cọc chưa hợp lệ.' });
    }
    const claimed = await Room.findOneAndUpdate({ _id: room._id, status: 'vacant' }, { $set: { status: 'occupied' } }, { new: true });
    if (!claimed) return res.status(409).json({ message: 'Phòng vừa được nhận thuê; hãy tải lại danh sách phòng.' });
    try {
      const contract = await Contract.create({ room: room._id, tenant: req.body.tenant, startDate, endDate, rentPrice: room.price, deposit });
      return res.status(201).json(contract);
    } catch (error) {
      if (!(await Contract.exists({ room: room._id, status: 'active' }))) await Room.findByIdAndUpdate(room._id, { status: 'vacant' });
      throw error;
    }
  } catch (error) { return next(error); }
});

router.patch('/contracts/:id/terminate', ...landlordOnly, async (req, res, next) => {
  try {
    const contract = await Contract.findById(req.params.id).populate({ path: 'room', populate: { path: 'building' } });
    if (!contract || String(contract.room.building.owner) !== String(req.user._id)) return res.status(404).json({ message: 'Không tìm thấy hợp đồng của bạn.' });
    if (contract.status !== 'active') return res.status(409).json({ message: 'Hợp đồng đã kết thúc.' });
    const terminated = await Contract.findOneAndUpdate(
      { _id: contract._id, status: 'active' },
      { $set: { status: 'terminated', endDate: new Date() } },
      { new: true }
    );
    if (!terminated) return res.status(409).json({ message: 'Hợp đồng vừa được kết thúc.' });
    await Room.findByIdAndUpdate(contract.room._id, { status: 'vacant' });
    return res.json(terminated);
  } catch (error) { return next(error); }
});

router.get('/invoices', protect, async (req, res, next) => {
  try {
    let invoices;
    if (req.user.role === 'tenant') {
      const filter = { tenant: req.user._id };
      if (req.query.roomId) {
        if (!validId(req.query.roomId)) return res.status(400).json({ message: 'Mã phòng không hợp lệ.' });
        const tenantRoom = await Contract.exists({ room: req.query.roomId, tenant: req.user._id });
        if (!tenantRoom) return res.status(403).json({ message: 'Bạn không có quyền xem hóa đơn của phòng này.' });
        filter.room = req.query.roomId;
      }
      invoices = await Invoice.find(filter).populate('room', 'code').sort({ month: -1 });
    } else {
      const rooms = await Room.find().populate('building', 'owner');
      const ids = rooms.filter((room) => String(room.building.owner) === String(req.user._id)).map((room) => room._id);
      invoices = await Invoice.find({ room: { $in: ids } }).populate('room', 'code').populate('tenant', 'name').sort({ month: -1 });
    }
    return res.json(invoices);
  } catch (error) { return next(error); }
});

router.post('/invoices/bulk', ...landlordOnly, async (req, res, next) => {
  try {
    const { month, rows } = req.body;
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(String(month || '')) || !Array.isArray(rows) || rows.length === 0) {
      return res.status(400).json({ message: 'Chọn tháng hợp lệ và nhập ít nhất một dòng.' });
    }
    const created = [];
    const rowErrors = {};
    for (const row of rows) {
      const roomKey = String(row.roomId || 'unknown');
      try {
        const room = await ownedRoom(row.roomId, req.user._id);
        if (!room) throw new Error('Phòng không thuộc dãy trọ của bạn.');
        const contract = await Contract.findOne({ room: room._id, status: 'active' });
        if (!contract) throw new Error('Phòng chưa có hợp đồng hiệu lực.');
        const building = room.building;
        const previous = await Invoice.findOne({ room: room._id, month: { $lt: month } }).sort({ month: -1 });
        const nextInvoice = await Invoice.findOne({ room: room._id, month: { $gt: month } }).sort({ month: 1 });
        if (nextInvoice) throw new Error(`Đã có hóa đơn kỳ ${nextInvoice.month}; không thể ghi lùi kỳ.`);
        const oldElectric = previous ? previous.newElectric : Number(row.oldElectric || 0);
        const oldWater = previous ? previous.newWater : Number(row.oldWater || 0);
        const newElectric = Number(row.newElectric);
        const newWater = Number(row.newWater);
        if (row.newElectric === '' || row.newElectric === null || row.newElectric === undefined || row.newWater === '' || row.newWater === null || row.newWater === undefined || ![newElectric, newWater].every(Number.isFinite) || newElectric < oldElectric || newWater < oldWater) {
          throw new Error(`Chỉ số mới phải là số và không thấp hơn số cũ (điện ${oldElectric}, nước ${oldWater}).`);
        }
        if (await Invoice.exists({ room: room._id, month })) throw new Error('Tháng này phòng đã có hóa đơn.');
        const total = room.price + (newElectric - oldElectric) * building.electricPrice + (newWater - oldWater) * building.waterPrice + building.serviceFee;
        const invoice = await Invoice.create({
          room: room._id, contract: contract._id, tenant: contract.tenant, month,
          roomPrice: room.price, oldElectric, newElectric, electricPrice: building.electricPrice,
          oldWater, newWater, waterPrice: building.waterPrice, serviceFee: building.serviceFee, total
        });
        created.push(invoice);
      } catch (error) { rowErrors[roomKey] = error.code === 11000 ? 'Tháng này phòng đã có hóa đơn.' : error.message; }
    }
    return res.status(created.length ? 201 : 400).json({ created, rowErrors, message: `${created.length} hóa đơn được tạo; ${Object.keys(rowErrors).length} dòng cần sửa.` });
  } catch (error) { return next(error); }
});

router.patch('/invoices/:id/paid', ...landlordOnly, async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id).populate({ path: 'room', populate: { path: 'building' } });
    if (!invoice || String(invoice.room.building.owner) !== String(req.user._id)) return res.status(404).json({ message: 'Không tìm thấy hóa đơn của bạn.' });
    invoice.paid = true;
    invoice.paidAt = new Date();
    await invoice.save();
    return res.json(invoice);
  } catch (error) { return next(error); }
});

router.get('/stats/revenue', ...landlordOnly, async (req, res, next) => {
  try {
    const year = Number.parseInt(req.query.year, 10) || new Date().getFullYear();
    const rooms = await Room.find().populate('building', 'owner');
    const roomIds = rooms.filter((room) => String(room.building.owner) === String(req.user._id)).map((room) => room._id);
    const rows = await Invoice.aggregate([
      { $match: { room: { $in: roomIds }, paid: true, month: { $regex: `^${year}-` } } },
      { $group: { _id: { $substr: ['$month', 5, 2] }, total: { $sum: '$total' }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);
    const monthly = Array.from({ length: 12 }, (_, index) => {
      const month = String(index + 1).padStart(2, '0');
      return { month, total: rows.find((row) => row._id === month)?.total || 0, count: rows.find((row) => row._id === month)?.count || 0 };
    });
    return res.json({ year, monthly, total: monthly.reduce((sum, row) => sum + row.total, 0) });
  } catch (error) { return next(error); }
});

router.get('/stats/debts', ...landlordOnly, async (req, res, next) => {
  try {
    const rooms = await Room.find().populate('building', 'owner');
    const roomIds = rooms.filter((room) => String(room.building.owner) === String(req.user._id)).map((room) => room._id);
    const debts = await Invoice.aggregate([
      { $match: { room: { $in: roomIds }, paid: false } },
      { $lookup: { from: 'rooms', localField: 'room', foreignField: '_id', as: 'roomData' } },
      { $unwind: '$roomData' },
      { $lookup: { from: 'users', localField: 'tenant', foreignField: '_id', as: 'tenantData' } },
      { $unwind: '$tenantData' },
      { $project: { month: 1, total: 1, roomCode: '$roomData.code', tenantName: '$tenantData.name', tenantPhone: '$tenantData.phone' } },
      { $sort: { month: -1, roomCode: 1 } }
    ]);
    return res.json(debts);
  } catch (error) { return next(error); }
});

router.get('/repairs', protect, async (req, res, next) => {
  try {
    let filter = {};
    if (req.user.role === 'tenant') filter.tenant = req.user._id;
    else {
      const rooms = await Room.find().populate('building', 'owner');
      filter.room = { $in: rooms.filter((room) => String(room.building.owner) === String(req.user._id)).map((room) => room._id) };
    }
    return res.json(await RepairRequest.find(filter).populate('room', 'code').populate('tenant', 'name phone').sort({ createdAt: -1 }));
  } catch (error) { return next(error); }
});

router.post('/repairs', ...tenantOnly, (req, res, next) => {
  uploadRepairImages(req, res, async (uploadError) => {
    if (uploadError) return res.status(400).json({ message: uploadError.message });
    try {
      const room = await Room.findById(req.body.roomId);
      const contract = room && await Contract.exists({ room: room._id, tenant: req.user._id, status: 'active' });
      if (!room || !contract) return res.status(403).json({ message: 'Bạn chỉ có thể gửi yêu cầu cho phòng đang thuê.' });
      const images = (req.files || []).map((file) => `/uploads/${file.filename}`);
      const repair = await RepairRequest.create({ room: room._id, tenant: req.user._id, description: req.body.description, images });
      return res.status(201).json(repair);
    } catch (error) { return next(error); }
  });
});

router.patch('/repairs/:id/status', ...landlordOnly, async (req, res, next) => {
  try {
    if (!['new', 'in_progress', 'done'].includes(req.body.status)) return res.status(400).json({ message: 'Trạng thái không hợp lệ.' });
    const repair = await RepairRequest.findById(req.params.id).populate({ path: 'room', populate: { path: 'building' } });
    if (!repair || String(repair.room.building.owner) !== String(req.user._id)) return res.status(404).json({ message: 'Không tìm thấy yêu cầu sửa chữa.' });
    repair.status = req.body.status;
    await repair.save();
    return res.json(repair);
  } catch (error) { return next(error); }
});

router.post('/leads', async (req, res, next) => {
  try {
    const { roomId, name, phone, email = '', message = '' } = req.body;
    if (!validId(roomId) || !name?.trim() || !phone?.trim()) return res.status(400).json({ message: 'Nhập tên, số điện thoại và phòng cần hỏi.' });
    const room = await Room.findById(roomId);
    if (!room) return res.status(404).json({ message: 'Không tìm thấy phòng.' });
    if (room.status !== 'vacant') return res.status(409).json({ message: 'Chỉ nhận đăng ký cho phòng còn trống.' });
    const lead = await Lead.create({ room: roomId, name, phone, email, message });
    return res.status(201).json({ message: 'Đã gửi thông tin. Chủ trọ sẽ liên hệ bạn.', leadId: lead._id });
  } catch (error) { return next(error); }
});

router.get('/leads', ...landlordOnly, async (req, res, next) => {
  try {
    const buildings = await Building.find({ owner: req.user._id }).select('_id');
    const rooms = await Room.find({ building: { $in: buildings.map((b) => b._id) } }).select('_id');
    return res.json(await Lead.find({ room: { $in: rooms.map((room) => room._id) } }).populate('room', 'code').sort({ createdAt: -1 }));
  } catch (error) { return next(error); }
});

router.patch('/leads/:id/status', ...landlordOnly, async (req, res, next) => {
  try {
    if (!['new', 'contacted', 'closed'].includes(req.body.status)) return res.status(400).json({ message: 'Trạng thái không hợp lệ.' });
    const lead = await Lead.findById(req.params.id).populate({ path: 'room', populate: { path: 'building' } });
    if (!lead || String(lead.room.building.owner) !== String(req.user._id)) return res.status(404).json({ message: 'Không tìm thấy khách hỏi phòng.' });
    lead.status = req.body.status;
    await lead.save();
    return res.json(lead);
  } catch (error) { return next(error); }
});

module.exports = router;
