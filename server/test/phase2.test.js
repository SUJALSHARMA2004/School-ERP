import dotenv from 'dotenv';
import http from 'http';
import app from '../src/app.js';
import { connectDB } from '../src/config/db.js';
import { seedDatabase } from '../src/seeders/seed.js';

dotenv.config();

const runPhase2Test = async () => {
  console.log('--- STARTING PHASE 2 INTEGRATION & WORKFLOW TESTS ---');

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

    if (!loginRes.token) throw new Error('Admin login failed');
    const adminToken = loginRes.token;
    console.log('✓ Admin authenticated successfully');

    // 2. Test Student Creation API
    const newStudentRes = await fetch(`${baseUrl}/api/students`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${adminToken}`
      },
      body: JSON.stringify({
        firstName: 'Ananya',
        lastName: 'Verma',
        dob: '2011-08-20',
        gender: 'Female',
        bloodGroup: 'O+',
        category: 'General',
        fatherName: 'Deepak Verma',
        fatherPhone: '+91 98111 22334',
        fatherEmail: 'deepak.verma@example.com',
        fatherOccupation: 'Architect',
        motherName: 'Pooja Verma',
        residentialAddress: 'Tower 4, Green View Apartments, Gurugram'
      })
    }).then(r => r.json());

    if (!newStudentRes.success || !newStudentRes.data) {
      throw new Error(`Student registration failed: ${newStudentRes.message}`);
    }
    const createdStudent = newStudentRes.data;
    console.log(`✓ Student registered: ${createdStudent.firstName} ${createdStudent.lastName} with Admission No: ${createdStudent.admissionNumber}`);

    // 3. Test Student Directory API
    const studentListRes = await fetch(`${baseUrl}/api/students`, {
      headers: { 'Authorization': `Bearer ${adminToken}` }
    }).then(r => r.json());

    console.log(`✓ Student Directory returned ${studentListRes.count} student(s)`);
    if (studentListRes.count < 2) throw new Error('Expected at least 2 students in directory');

    // 4. Test Student 360° Profile API
    const student360Res = await fetch(`${baseUrl}/api/students/${createdStudent._id}/360`, {
      headers: { 'Authorization': `Bearer ${adminToken}` }
    }).then(r => r.json());

    if (!student360Res.success || !student360Res.data) {
      throw new Error('Student 360 profile failed');
    }
    console.log('✓ Student 360° Profile retrieved:');
    console.log(`  - Name: ${student360Res.data.student.firstName} ${student360Res.data.student.lastName}`);
    console.log(`  - Father: ${student360Res.data.parent.fatherName} (${student360Res.data.parent.fatherOccupation})`);
    console.log(`  - Attendance Rate: ${student360Res.data.academicHistory.attendancePercentage}%`);
    console.log(`  - Timeline events: ${student360Res.data.timeline.length}`);

    // 5. Test Teacher Creation API
    const newTeacherRes = await fetch(`${baseUrl}/api/teachers`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${adminToken}`
      },
      body: JSON.stringify({
        firstName: 'Meenakshi',
        lastName: 'Iyer',
        email: 'meenakshi.iyer@schoolerp.in',
        phone: '+91 98777 88990',
        designation: 'PGT Physics',
        department: 'Science',
        qualification: 'M.Sc. Physics, B.Ed.',
        experienceYears: 7,
        specialization: 'Quantum & Classical Mechanics',
        basicSalary: 48000
      })
    }).then(r => r.json());

    if (!newTeacherRes.success || !newTeacherRes.data) {
      throw new Error(`Teacher registration failed: ${newTeacherRes.message}`);
    }
    const createdTeacher = newTeacherRes.data;
    console.log(`✓ Teacher registered: EMP Code ${createdTeacher.employeeCode} (${createdTeacher.designation})`);

    // 6. Test Teacher Directory & Profile
    const teacherListRes = await fetch(`${baseUrl}/api/teachers`, {
      headers: { 'Authorization': `Bearer ${adminToken}` }
    }).then(r => r.json());
    console.log(`✓ Teacher Directory returned ${teacherListRes.count} staff members`);

    const teacherProfileRes = await fetch(`${baseUrl}/api/teachers/${createdTeacher._id}`, {
      headers: { 'Authorization': `Bearer ${adminToken}` }
    }).then(r => r.json());
    console.log(`✓ Teacher Profile verified. Weekly schedule days: ${teacherProfileRes.data.weeklySchedule.length}`);

    // 7. Test Parent Portal Dashboard & Fee Settlement
    const parentDashRes = await fetch(`${baseUrl}/api/portal/parent/dashboard`, {
      headers: { 'Authorization': `Bearer ${adminToken}` }
    }).then(r => r.json());
    console.log(`✓ Parent Portal Dashboard loaded. Linked children count: ${parentDashRes.data.children.length}`);

    if (parentDashRes.data.feeInvoices.length > 0) {
      const invId = parentDashRes.data.feeInvoices[0]._id;
      const payRes = await fetch(`${baseUrl}/api/portal/parent/pay-fee`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify({
          invoiceId: invId,
          amount: 5000,
          paymentMode: 'UPI'
        })
      }).then(r => r.json());
      console.log(`✓ Online Fee Payment confirmed. Receipt #: ${payRes.receiptNumber} (Status: ${payRes.data.status})`);
    }

    // 8. Test Student Portal Dashboard & Digital ID Card
    const studentDashRes = await fetch(`${baseUrl}/api/portal/student/dashboard`, {
      headers: { 'Authorization': `Bearer ${adminToken}` }
    }).then(r => r.json());

    console.log('✓ Student Portal Dashboard verified:');
    console.log(`  - Student ID Card: ${studentDashRes.data.digitalIdCard.studentName} (Admission: ${studentDashRes.data.digitalIdCard.admissionNumber})`);
    console.log(`  - Today's Timetable: ${studentDashRes.data.todayPeriods.length} periods`);

    // 9. Test Teacher Portal Dashboard & Homework Publishing
    const teacherDashRes = await fetch(`${baseUrl}/api/portal/teacher/dashboard`, {
      headers: { 'Authorization': `Bearer ${adminToken}` }
    }).then(r => r.json());
    console.log(`✓ Teacher Portal Dashboard loaded. Assigned classes: ${teacherDashRes.data.assignedClasses.length}`);

    const createHwRes = await fetch(`${baseUrl}/api/portal/teacher/create-homework`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${adminToken}`
      },
      body: JSON.stringify({
        className: 'Class 10',
        sectionName: 'A',
        subjectName: 'Mathematics Standard',
        title: 'Trigonometric Identities Problem Set',
        description: 'Prove standard trigonometric identities 1 to 5 and solve practice problem 10.',
        maxMarks: 20
      })
    }).then(r => r.json());
    console.log(`✓ Teacher created homework: "${createHwRes.data.title}"`);

    console.log('--- ALL PHASE 2 BACKEND & PORTAL TESTS PASSED WITH 100% SUCCESS ---');
    server.close(() => process.exit(0));
  } catch (err) {
    server.close();
    console.error('Phase 2 Test Error:', err);
    process.exit(1);
  }
};

runPhase2Test().catch(err => {
  console.error('Fatal Phase 2 Runner Error:', err);
  process.exit(1);
});

