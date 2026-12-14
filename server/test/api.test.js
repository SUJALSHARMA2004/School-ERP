import dotenv from 'dotenv';
import http from 'http';
import app from '../src/app.js';
import { connectDB } from '../src/config/db.js';
import { seedDatabase } from '../src/seeders/seed.js';

dotenv.config();

const runApiTest = async () => {
  console.log('--- STARTING PHASE 1 HTTP API INTEGRATION TEST ---');

  await connectDB();
  await seedDatabase();

  const server = http.createServer(app);
  await new Promise(resolve => server.listen(0, resolve));
  const port = server.address().port;
  const baseUrl = `http://localhost:${port}`;
  console.log(`✓ Test server running on ${baseUrl}`);

  try {
    // 1. Health check
    const healthRes = await fetch(`${baseUrl}/api/health`).then(r => r.json());
    console.log('✓ Health check response:', healthRes.status, '| Board support:', healthRes.boardSupport);
    if (healthRes.status !== 'ONLINE') throw new Error('Health check failed');

    // 2. Authentication Login (Valid)
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'superadmin@schoolerp.in',
        password: 'Admin@123'
      })
    }).then(r => r.json());

    if (!loginRes.success || !loginRes.token) {
      throw new Error(`Login failed: ${loginRes.message}`);
    }
    console.log(`✓ Super Admin logged in successfully. Received JWT token (length ${loginRes.token.length}). User role: ${loginRes.user.role}`);

    const token = loginRes.token;

    // 3. Authentication Login (Invalid Password Protection)
    const badLoginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'superadmin@schoolerp.in',
        password: 'WrongPassword'
      })
    });
    console.log(`✓ Security test: Invalid login rejected with status ${badLoginRes.status}`);
    if (badLoginRes.status !== 401) throw new Error('Invalid login was not rejected with 401!');

    // 4. Test Super Admin Dashboard API
    const dashRes = await fetch(`${baseUrl}/api/superadmin/dashboard-summary`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    }).then(r => r.json());

    if (!dashRes.success || !dashRes.data) {
      throw new Error(`Dashboard API failed: ${dashRes.message}`);
    }
    console.log('✓ Super Admin Dashboard summary retrieved:');
    console.log(`  - Total Students: ${dashRes.data.summary.totalStudents}`);
    console.log(`  - Total Teachers: ${dashRes.data.summary.totalTeachers}`);
    console.log(`  - Student Attendance Rate: ${dashRes.data.summary.studentAttendanceRate}%`);
    console.log(`  - Total Fee Collected: ₹${dashRes.data.summary.totalFeeCollected.toLocaleString('en-IN')}`);
    console.log(`  - Revenue data points: ${dashRes.data.revenueTrend.length}`);

    // 5. Test Schools API
    const schoolsRes = await fetch(`${baseUrl}/api/superadmin/schools`, {
      headers: { 'Authorization': `Bearer ${token}` }
    }).then(r => r.json());
    console.log(`✓ Schools API returned ${schoolsRes.count} institution(s). Board: ${schoolsRes.data[0]?.board}`);

    // 6. Test RBAC Security (Attempting super admin route without token)
    const unauthorizedRes = await fetch(`${baseUrl}/api/superadmin/dashboard-summary`);
    console.log(`✓ RBAC Security check: Unauthenticated request rejected with status ${unauthorizedRes.status}`);
    if (unauthorizedRes.status !== 401) throw new Error('Expected 401 Unauthorized for missing token!');

    // 7. Test Quick Role Switch (with Super Admin token)
    const roleSwitchRes = await fetch(`${baseUrl}/api/auth/switch-demo-role`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ targetRole: 'teacher' })
    }).then(r => r.json());
    console.log(`✓ Quick Role Switch test: Switched to ${roleSwitchRes.user?.roleLabel} (${roleSwitchRes.user?.role})`);
    if (!roleSwitchRes.success) throw new Error('Quick Role Switch failed!');

    console.log('--- ALL PHASE 1 API INTEGRATION TESTS PASSED WITH 100% SUCCESS ---');
    server.close(() => {
      process.exit(0);
    });
  } catch (err) {
    server.close();
    throw err;
  }
};

runApiTest().catch(err => {
  console.error('API Test Error:', err);
  process.exit(1);
});
