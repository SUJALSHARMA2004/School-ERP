import dotenv from 'dotenv';
import http from 'http';
import app from './app.js';
import { connectDB } from './config/db.js';
import { seedDatabase } from './seeders/seed.js';

dotenv.config();

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // 1. Connect database
    await connectDB();

    // 2. Automatically seed if database is empty or initial boot
    await seedDatabase();

    // 3. Start HTTP server
    const server = http.createServer(app);

    server.listen(PORT, () => {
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

