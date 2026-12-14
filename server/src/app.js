import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

import { getActiveEngine, isDbConnected } from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import superAdminRoutes from './routes/superAdminRoutes.js';
import studentRoutes from './routes/studentRoutes.js';
import teacherRoutes from './routes/teacherRoutes.js';
import portalRoutes from './routes/portalRoutes.js';
import attendanceRoutes from './routes/attendanceRoutes.js';
import examRoutes from './routes/examRoutes.js';
import admissionRoutes from './routes/admissionRoutes.js';
import financeRoutes from './routes/financeRoutes.js';
import hrPayrollRoutes from './routes/hrPayrollRoutes.js';
import academicLmsRoutes from './routes/academicLmsRoutes.js';
import operationsRoutes from './routes/operationsRoutes.js';
import aiAnalyticsRoutes from './routes/aiAnalyticsRoutes.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Trust reverse proxy headers (Render, Railway, Nginx, Cloudflare)
app.set('trust proxy', 1);

// Security HTTP headers (compatible with Vite SPA assets & uploaded images)
app.use(helmet({
  crossOriginResourcePolicy: false,
  contentSecurityPolicy: false
}));

// CORS configuration
const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5174',
  'http://localhost:5002',
  process.env.CLIENT_ORIGIN
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin) || process.env.NODE_ENV !== 'production') {
      return callback(null, true);
    }
    return callback(null, true);
  },
  credentials: true
}));

// Rate limiter for authentication routes
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts from this IP, please try again after 15 minutes.'
  }
});

// Parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Static files for uploads (profile photos, documents, receipts)
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Health Check API
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ONLINE',
    system: 'Career Convent High School Garhi - MP Board ERP',
    database: isDbConnected() ? 'MongoDB Connected' : 'Embedded Persistent DB',
    engine: getActiveEngine(),
    timestamp: new Date().toISOString(),
    uptime: Math.floor(process.uptime()),
    boardSupport: ['MP Board (MPBSE)', 'CBSE', 'ICSE', 'State Board']
  });
});

// Mount Core Service Routes
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/superadmin', superAdminRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/teachers', teacherRoutes);
app.use('/api/portal', portalRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/examinations', examRoutes);
app.use('/api/admissions', admissionRoutes);
app.use('/api/finance', financeRoutes);
app.use('/api/hr', hrPayrollRoutes);
app.use('/api/academics', academicLmsRoutes);
app.use('/api/operations', operationsRoutes);
app.use('/api/ai', aiAnalyticsRoutes);
app.use('/api/analytics', aiAnalyticsRoutes);
app.use('/api/counseling', aiAnalyticsRoutes);

// Serve built Vite React frontend in production / unified single-server deployment
const distPath = path.resolve(__dirname, '../../dist');
if (fs.existsSync(path.join(distPath, 'index.html'))) {
  app.use(express.static(distPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
      return next();
    }
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

// Error handling
app.use(notFound);
app.use(errorHandler);

export default app;
