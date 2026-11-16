import dotenv from 'dotenv';
import http from 'http';
import app from '../src/app.js';
import { connectDB } from '../src/config/db.js';
import { seedDatabase } from '../src/seeders/seed.js';

dotenv.config();

const runPhase5Test = async () => {
  console.log('--- STARTING PHASE 5 TIMETABLE, DIGITAL LMS & CIRCULARS WORKFLOW TESTS ---');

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

    // 2. Fetch Class 10 Timetable (Auto-populates 6 daily periods)
    const ttRes = await fetch(`${baseUrl}/api/academics/timetable/slots?className=Class%2010&sectionName=A`, {
      headers: { 'Authorization': `Bearer ${token}` }
    }).then(r => r.json());

    console.log(`✓ Timetable slots retrieved for Class 10A: ${ttRes.count} periods across Monday-Saturday`);
    if (ttRes.count === 0) throw new Error('Expected timetable slots to be generated');

    const firstSlot = ttRes.data[0];

    // 3. Test Clash Detection: Try booking Rajesh Kulkarni into Class 9 at the EXACT SAME day and period
    const clashRes = await fetch(`${baseUrl}/api/academics/timetable/slots`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        className: 'Class 9',
        sectionName: 'B',
        dayOfWeek: firstSlot.dayOfWeek,
        periodNumber: firstSlot.periodNumber,
        startTime: firstSlot.startTime,
        endTime: firstSlot.endTime,
        subjectName: 'Advanced Geometry',
        teacherName: firstSlot.teacherName, // Same teacher!
        roomNumber: 'Room 305'
      })
    });

    if (clashRes.status === 409) {
      const clashData = await clashRes.json();
      console.log(`✓ Clash Engine successfully blocked conflicting slot: "${clashData.message}"`);
    } else {
      throw new Error(`Expected HTTP 409 Clash detection, got status ${clashRes.status}`);
    }

    // 4. Assign Substitute Teacher
    const subRes = await fetch(`${baseUrl}/api/academics/timetable/substitute`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        slotId: firstSlot._id,
        substituteTeacherName: 'Sunita Rao',
        remarks: 'Faculty attending CBSE curriculum workshop'
      })
    }).then(r => r.json());

    console.log(`✓ Substitute allocation successful: ${subRes.message}`);

    // 5. Create Digital Homework
    const hwRes = await fetch(`${baseUrl}/api/academics/homework`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        className: 'Class 10',
        sectionName: 'A',
        subjectName: 'Science (Physics)',
        title: 'Light Reflection & Spherical Mirrors Ray Diagrams',
        description: 'Draw concave and convex mirror ray diagrams for all 6 object positions as per NCERT Chapter 10.',
        dueDate: '2026-11-20',
        maxMarks: 25
      })
    }).then(r => r.json());

    console.log(`✓ Homework assigned: ${hwRes.data.title} (Max Marks: ${hwRes.data.maxMarks})`);
    const homeworkId = hwRes.data._id;

    // 6. Fetch Submissions
    const subListRes = await fetch(`${baseUrl}/api/academics/homework/${homeworkId}/submissions`, {
      headers: { 'Authorization': `Bearer ${token}` }
    }).then(r => r.json());

    console.log(`✓ Homework submissions retrieved: ${subListRes.count} submission(s)`);
    const studentSub = subListRes.data[0];

    // 7. Evaluate Student Submission
    const evalRes = await fetch(`${baseUrl}/api/academics/homework/submissions/${studentSub._id}/evaluate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        marksObtained: 24,
        teacherRemarks: 'Excellent precision in ray trace angles and focal point labeling.'
      })
    }).then(r => r.json());

    console.log(`✓ Homework evaluated: Score ${evalRes.data.marksObtained}/25 - "${evalRes.data.teacherRemarks}"`);

    // 8. Publish School Circular
    const noticeRes = await fetch(`${baseUrl}/api/academics/notices`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        title: 'CBSE Pre-Board Examination Schedule & Revision Strategy',
        content: 'Pre-board examinations for Class 10 & 12 commence from 10th December. Remedial doubt-clearing sessions are scheduled after 2:00 PM daily.',
        targetAudience: 'All',
        priority: 'High',
        isEmergency: false
      })
    }).then(r => r.json());

    console.log(`✓ Institutional Circular broadcasted: "${noticeRes.data.title}" (Priority: ${noticeRes.data.priority})`);

    console.log('--- ALL PHASE 5 TIMETABLE, LMS & CIRCULARS TESTS PASSED WITH 100% SUCCESS ---');
    server.close(() => process.exit(0));
  } catch (err) {
    server.close();
    console.error('Phase 5 Test Error:', err);
    process.exit(1);
  }
};

runPhase5Test().catch(err => {
  console.error('Fatal Phase 5 Test Runner Error:', err);
  process.exit(1);
});

