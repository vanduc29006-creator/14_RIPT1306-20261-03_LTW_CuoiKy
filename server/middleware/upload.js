const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');

const uploadDir = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });
const allowed = new Set(['image/jpeg', 'image/png', 'image/webp']);
const extensions = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };

const storage = multer.diskStorage({
  destination: (_req, _file, done) => done(null, uploadDir),
  filename: (_req, file, done) => done(null, `${crypto.randomUUID()}${extensions[file.mimetype] || '.img'}`)
});

const uploadRepairImages = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 5 },
  fileFilter: (_req, file, done) => {
    if (!allowed.has(file.mimetype)) return done(new Error('Chỉ nhận ảnh JPG, PNG hoặc WEBP.'));
    return done(null, true);
  }
}).array('images', 5);

module.exports = { uploadRepairImages };
