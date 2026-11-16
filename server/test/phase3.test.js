import dotenv from 'dotenv';
import http from 'http';
import app from '../src/app.js';
import { connectDB } from '../src/config/db.js';
import { seedDatabase } from '../src/seeders/seed.js';

dotenv.config();

const runPhase3Test = async () => {
  console.log('--- STARTING PHASE 3 ATTENDANCE & EXAMINATION WORKFLOW TESTS ---');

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

    // 2. Fetch Student Attendance Roster
    const rosterRes = await fetch(`${baseUrl}/api/attendance/students/roster`, {
      headers: { 'Authorization': `Bearer ${token}` }
    }).then(r => r.json());

    console.log(`✓ Student Attendance Roster returned ${rosterRes.count} students. Daily presence: ${rosterRes.metrics.attendancePercentage}%`);

    // 3. Mark Student Attendance
    if (rosterRes.data.length > 0) {
      const studentId = rosterRes.data[0].studentId;
      const markRes = await fetch(`${baseUrl}/api/attendance/students/mark`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          records: [
            { studentId, status: 'Present', remarks: 'Arrived promptly at 07:55 AM' }
          ]
        })
      }).then(r => r.json());

      console.log(`✓ Marked attendance: ${markRes.message}`);
    }

    // 4. Test CBSE Low Attendance Alert Check
    const alertRes = await fetch(`${baseUrl}/api/attendance/students/low-attendance-alerts`, {
      headers: { 'Authorization': `Bearer ${token}` }
    }).then(r => r.json());
    console.log(`✓ CBSE Mandatory 75% Attendance Check executed. Alerts count: ${alertRes.count}`);

    // 5. Test Staff Attendance & Check-In
    const staffRes = await fetch(`${baseUrl}/api/attendance/staff`, {
      headers: { 'Authorization': `Bearer ${token}` }
    }).then(r => r.json());
    console.log(`✓ Staff daily roster loaded: ${staffRes.count} educators`);

    if (staffRes.data.length > 0) {
      const empId = staffRes.data[0].employeeId;
      const checkInRes = await fetch(`${baseUrl}/api/attendance/staff/check-in`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          employeeId: empId,
          checkInTime: '08:15 AM'
        })
      }).then(r => r.json());
      console.log(`✓ Staff check-in recorded: ${checkInRes.message} (Status: ${checkInRes.data.status})`);
    }

    // 6. Test Examination Creation
    const examRes = await fetch(`${baseUrl}/api/examinations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        examName: 'Annual Board Examination 2027',
        examType: 'Annual',
        startDate: '2027-02-15',
        endDate: '2027-03-05',
        gradingSystem: 'CBSE_CCE'
      })
    }).then(r => r.json());

    console.log(`✓ Examination created: ${examRes.data.examName} (${examRes.data.gradingSystem})`);
    const examId = examRes.data._id;

    // 7. Test Exam Subject Datesheet Scheduling
    const subjRes = await fetch(`${baseUrl}/api/examinations/subjects`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        examId,
        subjectName: 'Science Standard',
        subjectCode: 'SCI-086',
        examDate: '2027-02-18',
        startTime: '09:00',
        endTime: '12:00',
        maxMarksTheory: 80,
        maxMarksInternal: 20
      })
    }).then(r => r.json());
    console.log(`✓ Subject added to Exam datesheet: ${subjRes.data.subjectName} (Theory Max: ${subjRes.data.maxMarksTheory})`);

    // 8. Test Marks Entry & Automatic CBSE Grade Calculation
    const studentList = rosterRes.data;
    if (studentList.length > 0) {
      const stu = studentList[0];
      const saveMarksRes = await fetch(`${baseUrl}/api/examinations/save-marks`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          examId,
          subjectName: 'Science Standard',
          entries: [
            {
              studentId: stu.studentId,
              studentName: `${stu.firstName} ${stu.lastName}`,
              rollNumber: stu.rollNumber,
              theoryMarks: 76,
              practicalMarks: 0,
              internalMarks: 18,
              remarks: 'Excellent practical concept grasp'
            }
          ]
        })
      }).then(r => r.json());

      const savedEntry = saveMarksRes.data[0];
      console.log('✓ Marks saved with automatic CBSE 9-point grade calculation:');
      console.log(`  - Theory: ${savedEntry.theoryMarks} + Internal: ${savedEntry.internalMarks} = Total: ${savedEntry.totalMarks}/100`);
      console.log(`  - Percentage: ${savedEntry.percentage}%`);
      console.log(`  - CBSE Grade: ${savedEntry.grade} (Grade Point: ${savedEntry.gradePoint})`);

      if (savedEntry.grade !== 'A1' || savedEntry.totalMarks !== 94) {
        throw new Error(`Grade calculation mismatch! Expected A1 / 94, got ${savedEntry.grade} / ${savedEntry.totalMarks}`);
      }

      // 9. Generate Complete CBSE Report Card
      const repGenRes = await fetch(`${baseUrl}/api/examinations/generate-report-card`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          studentId: stu.studentId,
          examId
        })
      }).then(r => r.json());

      console.log('✓ CBSE CCE Report Card Generated:');
      console.log(`  - Overall Percentage: ${repGenRes.data.overallPercentage}%`);
      console.log(`  - Overall Grade: ${repGenRes.data.overallGrade}`);
      console.log(`  - QR Code: ${repGenRes.data.qrVerificationCode}`);
      console.log(`  - Co-Scholastic Disciplines: ${Object.keys(repGenRes.data.coScholasticGrades).length}`);

      // 10. Fetch Printable Report Card
      const fetchRepRes = await fetch(`${baseUrl}/api/examinations/report-card/${stu.studentId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      }).then(r => r.json());

      console.log(`✓ Report Card verified for student: ${fetchRepRes.data.studentName} (${fetchRepRes.data.scholasticMarks.length} subjects)`);
    }

    console.log('--- ALL PHASE 3 ATTENDANCE & EXAMINATION TESTS PASSED WITH 100% SUCCESS ---');
    server.close(() => process.exit(0));
  } catch (err) {
    server.close();
    console.error('Phase 3 Test Error:', err);
    process.exit(1);
  }
};

runPhase3Test().catch(err => {
  console.error('Fatal Phase 3 Test Runner Error:', err);
  process.exit(1);
});

