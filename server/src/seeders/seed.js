import School from '../models/School.js';
import Branch from '../models/Branch.js';
import AcademicYear from '../models/AcademicYear.js';
import User, { hashPassword } from '../models/User.js';
import ClassModel from '../models/Class.js';
import Section from '../models/Section.js';
import Subject from '../models/Subject.js';
import Student from '../models/Student.js';
import Employee from '../models/Employee.js';
import FeeInvoice from '../models/FeeInvoice.js';
import Notice from '../models/Notice.js';
import Examination from '../models/Examination.js';
import AuditLog from '../models/AuditLog.js';
import { ROLES, BOARDS, INVOICE_STATUS } from '../config/constants.js';

export const seedDatabase = async () => {
  try {
    const existingAdmin = await User.findOne({ email: 'superadmin@schoolerp.in' });
    if (existingAdmin) {
      // Database already seeded
      return;
    }

    console.log('[Seeder] Initializing Enterprise School ERP seed data...');

    // 1. Create or Find School
    let school = await School.findOne({});
    if (!school) {
      school = await School.create({
        name: 'Career Convent High School Garhi',
        code: 'CCHS-GARHI',
        board: BOARDS.MPBSE,
        affiliationNumber: '2026/10293',
        logoUrl: '/assets/school-logo.png',
        sealUrl: '/assets/school-seal.png',
        address: {
          street: 'Main Road, Garhi',
          city: 'Garhi',
          state: 'Madhya Pradesh',
          pincode: '471515',
          country: 'India'
        },
        contact: {
          phone: '+91 99000 11223',
          email: 'careerconventgarhi@gmail.com',
          website: 'https://careerconventgarhi.in'
        },
        currency: 'INR',
        currencySymbol: '₹',
        academicYearStartMonth: 4,
        settings: {
          allowOnlineFeePayment: true,
          sendWhatsappAlerts: true,
          enableMultiBranch: true,
          autoGenerateAdmissionNumber: true,
          themePrimaryColor: '#4f46e5'
        },
        modulesEnabled: {
          admissions: true,
          attendance: true,
          examinations: true,
          fees: true,
          lms: true,
          transport: true,
          library: true,
          hostel: true,
          medical: true,
          aiAssistant: true,
          hrPayroll: true
        },
        status: 'active'
      });
    }

    // 2. Create Branches
    let mainBranch = await Branch.findOne({ isMainBranch: true });
    if (!mainBranch) {
      mainBranch = await Branch.create({
        schoolId: school._id,
        branchName: 'Main Campus (Garhi)',
        branchCode: 'CCHS-GARHI-01',
        address: 'Main Campus, Garhi, Madhya Pradesh',
        phone: '+91 7682 245001',
        email: 'info@careerconvent.edu.in',
        isMainBranch: true,
        status: 'active'
      });
    }

    let southBranch = await Branch.findOne({ branchCode: 'CCHS-GARHI-02' });
    if (!southBranch) {
      southBranch = await Branch.create({
        schoolId: school._id,
        branchName: 'Garhi City Wing',
        branchCode: 'CCHS-GARHI-02',
        address: 'Near Old Bus Stand, Garhi, Madhya Pradesh',
        phone: '+91 7682 245002',
        email: 'wing@careerconvent.edu.in',
        isMainBranch: false,
        status: 'active'
      });
    }

    // 3. Create Academic Year
    let academicYear = await AcademicYear.findOne({ isCurrent: true });
    if (!academicYear) {
      academicYear = await AcademicYear.create({
        schoolId: school._id,
        yearName: '2026-2027',
        startDate: '2026-04-01',
        endDate: '2027-03-31',
        isCurrent: true,
        status: 'active'
      });
    }

    // 4. Create Core Users with proper bcrypt hashes
    const defaultPasswordHash = await hashPassword('Admin@123');
    const teacherPasswordHash = await hashPassword('Teacher@123');
    const studentPasswordHash = await hashPassword('Student@123');
    const parentPasswordHash = await hashPassword('Parent@123');

    // Super Admin
    await User.create({
      schoolId: school._id,
      branchId: mainBranch._id,
      firstName: 'Vikramaditya',
      lastName: 'Singhania',
      email: 'superadmin@schoolerp.in',
      phone: '+91 99000 11223',
      passwordHash: defaultPasswordHash,
      role: ROLES.SUPER_ADMIN,
      isActive: true
    });

    // School Owner
    await User.create({
      schoolId: school._id,
      branchId: mainBranch._id,
      firstName: 'Dr. Anand',
      lastName: 'Poddar',
      email: 'owner@schoolerp.in',
      phone: '+91 99000 11224',
      passwordHash: defaultPasswordHash,
      role: ROLES.SCHOOL_OWNER,
      isActive: true
    });

    // Principal
    await User.create({
      schoolId: school._id,
      branchId: mainBranch._id,
      firstName: 'Dr. Meenakshi',
      lastName: 'Sundaram',
      email: 'principal@schoolerp.in',
      phone: '+91 98111 22334',
      passwordHash: defaultPasswordHash,
      role: ROLES.PRINCIPAL,
      isActive: true
    });

    // Teacher
    const teacherUser = await User.create({
      schoolId: school._id,
      branchId: mainBranch._id,
      firstName: 'Rajesh',
      lastName: 'Kulkarni',
      email: 'teacher@schoolerp.in',
      phone: '+91 98222 33445',
      passwordHash: teacherPasswordHash,
      role: ROLES.TEACHER,
      isActive: true
    });

    // Student
    const studentUser = await User.create({
      schoolId: school._id,
      branchId: mainBranch._id,
      firstName: 'Aarav',
      lastName: 'Sharma',
      email: 'student@schoolerp.in',
      phone: '+91 98333 44556',
      passwordHash: studentPasswordHash,
      role: ROLES.STUDENT,
      isActive: true
    });

    // Parent
    await User.create({
      schoolId: school._id,
      branchId: mainBranch._id,
      firstName: 'Rajesh',
      lastName: 'Sharma',
      email: 'parent@schoolerp.in',
      phone: '+91 98444 55667',
      passwordHash: parentPasswordHash,
      role: ROLES.PARENT,
      isActive: true
    });

    // Accountant
    await User.create({
      schoolId: school._id,
      branchId: mainBranch._id,
      firstName: 'Suresh',
      lastName: 'Agarwal',
      email: 'accountant@schoolerp.in',
      phone: '+91 98555 66778',
      passwordHash: defaultPasswordHash,
      role: ROLES.ACCOUNTANT,
      isActive: true
    });

    // 5. Create Classes and Sections
    const class10 = await ClassModel.create({
      schoolId: school._id,
      branchId: mainBranch._id,
      className: 'Class 10',
      classNumeric: 10,
      stream: 'General',
      status: 'active'
    });

    const sec10A = await Section.create({
      schoolId: school._id,
      branchId: mainBranch._id,
      classId: class10._id,
      sectionName: 'A',
      roomNumber: 'Room 301',
      maxCapacity: 40,
      status: 'active'
    });

    // 6. Create Subjects
    await Subject.create([
      { schoolId: school._id, subjectName: 'English Communicative', subjectCode: 'ENG-101', type: 'Core', creditHours: 5 },
      { schoolId: school._id, subjectName: 'Mathematics Standard', subjectCode: 'MATH-041', type: 'Core', creditHours: 6 },
      { schoolId: school._id, subjectName: 'Science & Technology', subjectCode: 'SCI-086', type: 'Core', creditHours: 6 },
      { schoolId: school._id, subjectName: 'Social Science', subjectCode: 'SST-087', type: 'Core', creditHours: 5 },
      { schoolId: school._id, subjectName: 'Information Technology', subjectCode: 'IT-402', type: 'Elective', creditHours: 4 }
    ]);

    // 7. Create Student Profile
    await Student.create({
      schoolId: school._id,
      branchId: mainBranch._id,
      userId: studentUser._id,
      admissionNumber: 'ADM-2026-001',
      rollNumber: '101',
      currentClassId: class10._id,
      currentSectionId: sec10A._id,
      currentAcademicYearId: academicYear._id,
      firstName: 'Aarav',
      lastName: 'Sharma',
      dob: '2010-05-15',
      gender: 'Male',
      bloodGroup: 'B+',
      category: 'General',
      religion: 'Hindu',
      nationality: 'Indian',
      status: 'active'
    });

    // 8. Create Employee Profile
    await Employee.create({
      schoolId: school._id,
      branchId: mainBranch._id,
      userId: teacherUser._id,
      employeeCode: 'EMP-T-042',
      designation: 'Senior PGT Mathematics',
      department: 'Academics',
      joiningDate: '2021-06-15',
      qualification: 'M.Sc. Mathematics, B.Ed.',
      employmentType: 'Full-Time',
      employmentStatus: 'Active'
    });

    // 9. Sample Fee Invoices
    await FeeInvoice.create([
      {
        schoolId: school._id,
        branchId: mainBranch._id,
        invoiceNumber: 'INV-2026-Q1-001',
        billingCycle: 'Quarter 1 (Apr - Jun 2026)',
        totalAmount: 24500,
        paidAmount: 24500,
        balanceAmount: 0,
        dueDate: '2026-04-15',
        status: INVOICE_STATUS.PAID
      },
      {
        schoolId: school._id,
        branchId: mainBranch._id,
        invoiceNumber: 'INV-2026-Q2-002',
        billingCycle: 'Quarter 2 (Jul - Sep 2026)',
        totalAmount: 24500,
        paidAmount: 10000,
        balanceAmount: 14500,
        dueDate: '2026-07-15',
        status: INVOICE_STATUS.PARTIALLY_PAID
      }
    ]);

    // 10. Sample Examination
    await Examination.create({
      schoolId: school._id,
      branchId: mainBranch._id,
      academicYearId: academicYear._id,
      examName: 'Mid-Term Examination 2026',
      examType: 'Half_Yearly',
      startDate: '2026-09-15',
      endDate: '2026-09-28',
      gradingSystem: 'CBSE_CCE',
      isPublished: true,
      status: 'active'
    });

    // 11. Sample Notices
    await Notice.create([
      {
        schoolId: school._id,
        branchId: mainBranch._id,
        title: 'MP Board High School Examination Registration 2026-27',
        content: 'Registration for Class 10 MPBSE High School Board Examinations has commenced on Shiksha Portal. Please verify student details.',
        targetAudience: 'All',
        priority: 'Urgent',
        publishDate: new Date().toISOString()
      },
      {
        schoolId: school._id,
        branchId: mainBranch._id,
        title: 'Inter-School Science & AI Exhibition',
        content: 'Career Convent High School Garhi invites student innovators for the District Science & Robotics Challenge next Friday.',
        targetAudience: 'Students',
        priority: 'High',
        publishDate: new Date().toISOString()
      }
    ]);

    // 12. Initial Audit Log
    await AuditLog.create({
      schoolId: school._id,
      userId: null,
      userName: 'System Initializer',
      userRole: ROLES.SUPER_ADMIN,
      action: 'INITIALIZE',
      module: 'SYSTEM',
      targetEntity: 'Enterprise ERP Setup',
      description: 'System successfully provisioned with MP Board (MPBSE) curriculum and master admin profiles.'
    });

    console.log('[Seeder] Database seeding completed successfully.');
  } catch (error) {
    console.error('[Seeder Error] Failed seeding database:', error);
  }
};

export default seedDatabase;
