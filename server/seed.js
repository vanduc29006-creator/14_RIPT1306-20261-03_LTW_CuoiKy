require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { User, Building, Room, Contract, Invoice } = require('./models');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  const passwordHash = await bcrypt.hash('Demo@12345', 12);
  const landlord = await User.findOneAndUpdate(
    { email: 'chutro@demo.local' },
    { $set: { name: 'Chủ trọ Demo', phone: '0900000001', passwordHash, role: 'landlord' } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  const tenant1 = await User.findOneAndUpdate(
    { email: 'nguoithue1@demo.local' },
    { $set: { name: 'Trần Minh Anh', phone: '0900000002', passwordHash, role: 'tenant' } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  const tenant2 = await User.findOneAndUpdate(
    { email: 'nguoithue2@demo.local' },
    { $set: { name: 'Lê Hoàng Nam', phone: '0900000003', passwordHash, role: 'tenant' } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  const building = await Building.findOneAndUpdate(
    { name: 'Nhà trọ An Bình', owner: landlord._id },
    { $set: { address: 'Số 18 Trần Phú, Hà Đông, Hà Nội', electricPrice: 3800, waterPrice: 25000, serviceFee: 120000 } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  const specs = [
    ['P101', 3200000, 22, 'Phòng có ban công, điều hòa và nóng lạnh.', 'occupied'],
    ['P102', 3500000, 25, 'Phòng rộng, có khu bếp riêng.', 'occupied'],
    ['P201', 2900000, 20, 'Phòng sáng, gần khu tiện ích.', 'vacant'],
    ['P202', 3900000, 27, 'Phòng tầng cao, thang máy.', 'vacant'],
    ['P301', 3000000, 21, 'Phòng đang bảo trì đường nước.', 'maintenance'],
    ['P302', 4100000, 29, 'Căn hộ mini đủ nội thất.', 'occupied']
  ];
  const rooms = [];
  for (const [code, price, area, description, status] of specs) {
    rooms.push(await Room.findOneAndUpdate(
      { building: building._id, code },
      { $set: { price, area, description, status, amenities: ['Điều hòa', 'Nóng lạnh', 'Wifi'] } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    ));
  }
  const contracts = [];
  for (const [room, tenant] of [[rooms[0], tenant1], [rooms[1], tenant2], [rooms[5], tenant1]]) {
    contracts.push(await Contract.findOneAndUpdate(
      { room: room._id, tenant: tenant._id, status: 'active' },
      { $set: { startDate: new Date('2026-08-01'), endDate: new Date('2027-08-01'), rentPrice: room.price, deposit: room.price } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    ));
  }
  const invoiceSpecs = [
    { room: rooms[0], contract: contracts[0], tenant: tenant1, month: '2026-10', oldElectric: 1200, newElectric: 1310, oldWater: 45, newWater: 49, paid: true },
    { room: rooms[0], contract: contracts[0], tenant: tenant1, month: '2026-11', oldElectric: 1310, newElectric: 1420, oldWater: 49, newWater: 53, paid: false },
    { room: rooms[1], contract: contracts[1], tenant: tenant2, month: '2026-11', oldElectric: 880, newElectric: 970, oldWater: 31, newWater: 35, paid: false }
  ];
  for (const item of invoiceSpecs) {
    const total = item.room.price + (item.newElectric - item.oldElectric) * building.electricPrice + (item.newWater - item.oldWater) * building.waterPrice + building.serviceFee;
    await Invoice.findOneAndUpdate(
      { room: item.room._id, month: item.month },
      { $set: { contract: item.contract._id, tenant: item.tenant._id, roomPrice: item.room.price, oldElectric: item.oldElectric, newElectric: item.newElectric, electricPrice: building.electricPrice, oldWater: item.oldWater, newWater: item.newWater, waterPrice: building.waterPrice, serviceFee: building.serviceFee, total, paid: item.paid, paidAt: item.paid ? new Date() : null } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }
  console.log('Seed hoàn tất. Demo: chutro@demo.local, nguoithue1@demo.local, nguoithue2@demo.local / Demo@12345');
}

seed().catch((error) => { console.error(error); process.exitCode = 1; }).finally(() => mongoose.disconnect());
