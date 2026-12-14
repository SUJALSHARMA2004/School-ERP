import dotenv from 'dotenv';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import app from './app.js';
import { connectDB } from './config/db.js';
import { seedDatabase } from './seeders/seed.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from server/.env or root .env
dotenv.config({ path: path.join(__dirname, '../.env') });
dotenv.config();

const PORT = process.env.PORT || 5002;

const startServer = async () => {
  try {
    // 1. Connect database
    await connectDB();

    // 2. Automatically seed if database is empty or initial boot
    await seedDatabase();

    // 3. Start HTTP server
    const server = http.createServer(app);

    server.listen(PORT, '0.0.0.0', () => {
      console.log(`==================================================================`);
      console.log(`🚀 ENTERPRISE SCHOOL ERP API SERVER RUNNING ON PORT : ${PORT}`);
      console.log(`📡 Health Check  : http://localhost:${PORT}/api/health`);
      console.log(`🔒 Authentication: http://localhost:${PORT}/api/auth/login`);
      console.log(`🏫 Super Admin   : http://localhost:${PORT}/api/superadmin/dashboard-summary`);
      console.log(`==================================================================`);
    });

    // Graceful shutdown handlers
    const shutdown = () => {
      console.log('\n[Server] Gracefully shutting down...');
      server.close(() => {
        console.log('[Server] Closed remaining connections.');
        process.exit(0);
      });
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);

  } catch (error) {
    console.error('[Server Error] Fatal startup error:', error);
    process.exit(1);
  }
};

startServer();

