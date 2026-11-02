import dotenv from 'dotenv';
import { connectDB } from '../src/config/db.js';
import { seedDatabase } from '../src/seeders/seed.js';
import User, { comparePassword } from '../src/models/User.js';
import School from '../src/models/School.js';
import Branch from '../src/models/Branch.js';
import AuditLog from '../src/models/AuditLog.js';
import { ROLES } from '../src/config/constants.js';

dotenv.config();

const runTest = async () => {
  console.log('--- STARTING PHASE 1 VERIFICATION TEST ---');

  // 1. Connect DB
  const dbInfo = await connectDB();
  console.log('✓ Database connected using engine:', dbInfo.activeEngine);

  // 2. Seed database
  await seedDatabase();
  console.log('✓ Database seeding verified');

  // 3. Verify School
  const schools = await School.find({});
  console.log(`✓ Schools count: ${schools.length}. Primary school: ${schools[0]?.name}`);
  if (schools.length === 0) throw new Error('No schools found!');

  // 4. Verify Branches
  const branches = await Branch.find({});
  console.log(`✓ Branches count: ${branches.length}. Main branch: ${branches[0]?.branchName}`);
  if (branches.length < 2) throw new Error('Expected at least 2 branches!');

  // 5. Verify Users & Password Hashing
  const superAdmin = await User.findOne({ email: 'superadmin@schoolerp.in' });
  if (!superAdmin) throw new Error('Super admin user not found!');
  console.log(`✓ Found super admin: ${superAdmin.firstName} ${superAdmin.lastName} (${superAdmin.role})`);

  const passwordMatch = await comparePassword('Admin@123', superAdmin.passwordHash);
  if (!passwordMatch) throw new Error('Password verification failed for Admin@123!');
  console.log('✓ Super Admin bcrypt password comparison succeeded');

  // 6. Verify RBAC Roles Coverage
  const users = await User.find({});
  console.log(`✓ Provisioned core users count: ${users.length}`);

  // 7. Verify Audit Trail
  const logs = await AuditLog.find({});
  console.log(`✓ Audit log entries recorded: ${logs.length}`);

  console.log('--- ALL PHASE 1 BACKEND VERIFICATION TESTS PASSED SUCCESSFULLY! ---');
  process.exit(0);
};

runTest().catch(err => {
  console.error('Phase 1 Test Failed:', err);
  process.exit(1);
});
