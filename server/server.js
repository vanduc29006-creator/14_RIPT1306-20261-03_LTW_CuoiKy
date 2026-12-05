require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const api = require('./routes/api');

if (!process.env.MONGO_URI) throw new Error('Thiếu MONGO_URI trong file .env');
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 24) throw new Error('JWT_SECRET cần tối thiểu 24 ký tự.');

const app = express();
const allowedOrigins = String(process.env.CLIENT_URL || 'http://localhost:5174,http://127.0.0.1:5174').split(',').map((origin) => origin.trim());
app.use(cors({ origin: allowedOrigins, credentials: false }));
app.use(express.json({ limit: '1mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads'), { maxAge: '1d' }));

app.get('/', (_req, res) => res.json({ status: 'ok', service: 'RIPT1306 Room Rental API' }));
app.get('/api/health', (_req, res) => res.json({ status: 'ok', database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' }));
app.use('/api', api);
app.use((error, _req, res, _next) => {
  if (error.code === 11000) return res.status(409).json({ message: 'Dữ liệu đã tồn tại.' });
  if (error.name === 'ValidationError' || error.name === 'CastError') return res.status(400).json({ message: error.message });
  console.error(error);
  return res.status(500).json({ message: 'Máy chủ gặp lỗi. Hãy xem nhật ký server để biết thêm.' });
});

const port = Number(process.env.PORT) || 5000;
mongoose.connect(process.env.MONGO_URI)
  .then(() => app.listen(port, () => console.log(`API sẵn sàng tại http://localhost:${port}`)))
  .catch((error) => { console.error('Không kết nối được MongoDB:', error.message); process.exit(1); });
