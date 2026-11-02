import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOAD_ROOT = path.resolve(__dirname, '../../uploads');

// Ensure target upload directories exist
const docDir = path.join(UPLOAD_ROOT, 'documents');
const avatarDir = path.join(UPLOAD_ROOT, 'avatars');
const hwDir = path.join(UPLOAD_ROOT, 'homework');

[UPLOAD_ROOT, docDir, avatarDir, hwDir].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (file.fieldname === 'avatar' || file.fieldname === 'profilePhoto') {
      cb(null, avatarDir);
    } else if (file.fieldname === 'homework') {
      cb(null, hwDir);
    } else {
      cb(null, docDir);
    }
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`;
    cb(null, `${file.fieldname}-${uniqueSuffix}`);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedMimes = [
    'application/pdf',
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp'
  ];

  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file format. Only PDF, JPG, PNG, and WEBP documents are permitted.'), false);
  }
};

export const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter
});

export default upload;

