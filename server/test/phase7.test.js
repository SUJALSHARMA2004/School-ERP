import dotenv from 'dotenv';
import http from 'http';
import app from '../src/app.js';
import { connectDB } from '../src/config/db.js';
import { seedDatabase } from '../src/seeders/seed.js';

dotenv.config();

const runPhase7Test = async () => {
  console.log('--- STARTING PHASE 7 AI COGNITIVE ENGINE & ANALYTICS TESTS ---');

  await connectDB();
  await seedDatabase();

  const server = http.createServer(app);
  await new Promise(resolve => server.listen(0, resolve));
  const port = server.address().port;
  const baseUrl = `http://localhost:${port}`;
  console.log(`✓ Test server running on ${baseUrl}`);

  try {
    // 1. Authenticate as Super Admin
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'superadmin@schoolerp.in',
        password: 'Admin@123'
      })
    }).then(r => r.json());

    const token = loginRes.token;
    console.log('✓ Admin authenticated');

    // 2. Test AI Question Paper Generator
    const qpRes = await fetch(`${baseUrl}/api/ai/generate-question-paper`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        subject: 'Mathematics',
        classLevel: 'Class 10',
        totalMarks: 80,
        durationMinutes: 180,
        difficulty: 'Standard'
      })
    }).then(r => r.json());

    if (!qpRes.success || !qpRes.data.paperId) {
      throw new Error('Failed to generate AI Question Paper');
    }
    console.log(`✓ AI MP Board Question Paper generated: ${qpRes.data.paperId} (${qpRes.data.sections.length} sections, Total Marks: ${qpRes.data.totalMarks})`);

    // 3. Test AI Report Card Remarks Generator
    const remarksRes = await fetch(`${baseUrl}/api/ai/generate-remarks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        studentName: 'Aarav Sharma',
        className: 'Class 10-A',
        percentage: 88.5,
        overallGrade: 'A2',
        attendanceRate: 96.2,
        strengths: 'Mathematics, Science, disciplined conduct',
        growthAreas: 'Hindi essay writing'
      })
    }).then(r => r.json());

    if (!remarksRes.success || remarksRes.data.pedagogicalOptions.length !== 3) {
      throw new Error('Failed to generate AI remarks');
    }
    console.log(`✓ AI Pedagogical Remarks generated: ${remarksRes.data.pedagogicalOptions.length} distinct styles for ${remarksRes.data.studentName}`);

    // 4. Test AI Deficit Diagnostic
    const diagRes = await fetch(`${baseUrl}/api/ai/diagnose-deficit`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        studentName: 'Aarav Sharma',
        className: 'Class 10-A',
        subject: 'Mathematics'
      })
    }).then(r => r.json());

    if (!diagRes.success || !diagRes.data.aiStudyPlan) {
      throw new Error('Failed to run AI diagnostic');
    }
    console.log(`✓ AI Academic Deficit Diagnostic completed (${diagRes.data.weakAreas.length} weak areas diagnosed, 5-day study plan generated)`);

    // 5. Test CBSE OASIS Institutional Analytics
    const oasisRes = await fetch(`${baseUrl}/api/analytics/oasis-summary`, {
      headers: { 'Authorization': `Bearer ${token}` }
    }).then(r => r.json());

    if (!oasisRes.success || oasisRes.data.metrics.totalEnrollment !== 1024) {
      throw new Error('Failed to retrieve CBSE OASIS telemetry');
    }
    console.log(`✓ MP Board Institutional Analytics retrieved: ${oasisRes.data.schoolName} (PTR: ${oasisRes.data.metrics.teacherPupilRatio}, Compliance: ${oasisRes.data.complianceScore})`);

    // 6. Test Confidential Counseling Logs & Booking
    const listCounseling = await fetch(`${baseUrl}/api/counseling/counseling-sessions`, {
      headers: { 'Authorization': `Bearer ${token}` }
    }).then(r => r.json());

    console.log(`✓ Existing Counseling Sessions retrieved: ${listCounseling.data.length} records`);

    const bookCounseling = await fetch(`${baseUrl}/api/counseling/counseling-sessions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        studentName: 'Rohan Mehra',
        admissionNumber: 'ADM-2026-0205',
        className: 'Class 10-B',
        category: 'Career Guidance',
        date: '2026-11-25',
        confidentialNotes: 'Guidance on choosing between Science and Commerce stream.'
      })
    }).then(r => r.json());

    if (!bookCounseling.success || !bookCounseling.data.sessionId) {
      throw new Error('Failed to book confidential counseling session');
    }
    console.log(`✓ Confidential Counseling Session booked: ${bookCounseling.data.sessionId} for ${bookCounseling.data.studentName}`);

    console.log('\n===============================================================');
    console.log('🎉 ALL PHASE 7 AI COGNITIVE & ANALYTICS TESTS PASSED 100%');
    console.log('===============================================================\n');

    server.close();
    process.exit(0);
  } catch (err) {
    console.error('❌ PHASE 7 TEST FAILED:', err);
    server.close();
    process.exit(1);
  }
};

runPhase7Test();
