const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: { type: String, default: '', trim: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['landlord', 'tenant'], default: 'tenant', required: true }
}, { timestamps: true });

const buildingSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  address: { type: String, required: true, trim: true },
  electricPrice: { type: Number, min: 0, default: 3800 },
  waterPrice: { type: Number, min: 0, default: 25000 },
  serviceFee: { type: Number, min: 0, default: 120000 },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

const roomSchema = new mongoose.Schema({
  building: { type: mongoose.Schema.Types.ObjectId, ref: 'Building', required: true, index: true },
  code: { type: String, required: true, trim: true },
  price: { type: Number, required: true, min: 0 },
  area: { type: Number, required: true, min: 1 },
  description: { type: String, default: '' },
  amenities: [{ type: String, trim: true }],
  status: { type: String, enum: ['vacant', 'occupied', 'maintenance'], default: 'vacant', index: true }
}, { timestamps: true });
roomSchema.index({ building: 1, code: 1 }, { unique: true });

const contractSchema = new mongoose.Schema({
  room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true, index: true },
  tenant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  rentPrice: { type: Number, required: true, min: 0 },
  deposit: { type: Number, required: true, min: 0 },
  status: { type: String, enum: ['active', 'terminated'], default: 'active', index: true }
}, { timestamps: true });
contractSchema.index({ room: 1 }, { unique: true, partialFilterExpression: { status: 'active' } });

const invoiceSchema = new mongoose.Schema({
  room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
  contract: { type: mongoose.Schema.Types.ObjectId, ref: 'Contract', required: true },
  tenant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  month: { type: String, required: true, match: /^\d{4}-(0[1-9]|1[0-2])$/ },
  roomPrice: { type: Number, required: true, min: 0 },
  oldElectric: { type: Number, required: true, min: 0 },
  newElectric: { type: Number, required: true, min: 0 },
  electricPrice: { type: Number, required: true, min: 0 },
  oldWater: { type: Number, required: true, min: 0 },
  newWater: { type: Number, required: true, min: 0 },
  waterPrice: { type: Number, required: true, min: 0 },
  serviceFee: { type: Number, required: true, min: 0 },
  total: { type: Number, required: true, min: 0 },
  paid: { type: Boolean, default: false, index: true },
  paidAt: { type: Date, default: null }
}, { timestamps: true });
invoiceSchema.index({ room: 1, month: 1 }, { unique: true });

const repairRequestSchema = new mongoose.Schema({
  room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
  tenant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  description: { type: String, required: true, trim: true, maxlength: 2000 },
  images: [{ type: String }],
  status: { type: String, enum: ['new', 'in_progress', 'done'], default: 'new', index: true }
}, { timestamps: true });

const leadSchema = new mongoose.Schema({
  room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
  name: { type: String, required: true, trim: true },
  phone: { type: String, required: true, trim: true },
  email: { type: String, default: '', trim: true, lowercase: true },
  message: { type: String, default: '', maxlength: 1000 },
  status: { type: String, enum: ['new', 'contacted', 'closed'], default: 'new' }
}, { timestamps: true });

module.exports = {
  User: mongoose.models.User || mongoose.model('User', userSchema),
  Building: mongoose.models.Building || mongoose.model('Building', buildingSchema),
  Room: mongoose.models.Room || mongoose.model('Room', roomSchema),
  Contract: mongoose.models.Contract || mongoose.model('Contract', contractSchema),
  Invoice: mongoose.models.Invoice || mongoose.model('Invoice', invoiceSchema),
  RepairRequest: mongoose.models.RepairRequest || mongoose.model('RepairRequest', repairRequestSchema),
  Lead: mongoose.models.Lead || mongoose.model('Lead', leadSchema)
};
