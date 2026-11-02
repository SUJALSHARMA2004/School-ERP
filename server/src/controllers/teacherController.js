import Employee from '../models/Employee.js';
import User, { hashPassword } from '../models/User.js';
import EmployeeDocument from '../models/EmployeeDocument.js';
import ClassModel from '../models/Class.js';
import Subject from '../models/Subject.js';
import LeaveApplication from '../models/LeaveApplication.js';
import { ROLES } from '../config/constants.js';

export const getTeachers = async (req, res, next) => {
  try {
    const { department, status = 'Active', search } = req.query;
    const query = { schoolId: req.schoolId };

    if (department && department !== 'All') query.department = department;
    if (status && status !== 'all') query.employmentStatus = status;

    let employees = await Employee.find(query);

    // Fetch user details for names and emails
    const users = await User.find({ schoolId: req.schoolId });
    const userMap = Object.fromEntries(users.map(u => [String(u._id), u]));

    const enriched = employees.map(emp => {
      const u = userMap[String(emp.userId)] || {};
      return {
        ...emp.toObject(),
        fullName: `${u.firstName || 'Teacher'} ${u.lastName || ''}`.trim(),
        email: u.email || 'faculty@schoolerp.in',
        phone: u.phone || '+91 98000 00000',
        avatar: u.avatar
      };
    });

    let results = enriched;
    if (search) {
      const q = search.toLowerCase();
      results = results.filter(e =>
        e.fullName?.toLowerCase().includes(q) ||
        e.employeeCode?.toLowerCase().includes(q) ||
        e.designation?.toLowerCase().includes(q) ||
        e.specialization?.toLowerCase().includes(q)
      );
    }

    res.json({
      success: true,
      count: results.length,
      data: results
    });
  } catch (error) {
    next(error);
  }
};

export const getTeacherById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const employee = await Employee.findById(id);

    if (!employee) {
      return res.status(404).json({ success: false, message: 'Teacher profile not found.' });
    }

    const [user, documents, leaveApplications] = await Promise.all([
      employee.userId ? User.findById(employee.userId) : null,
      EmployeeDocument.find({ employeeId: employee._id }),
      LeaveApplication.find({ applicantId: employee._id, applicantType: 'Employee' })
    ]);

    // Timetable preview simulation
    const weeklySchedule = [
      { day: 'Monday', periods: ['08:30 - Math 10A (Room 301)', '10:00 - Math 10B (Room 302)', '12:30 - Lab Session'] },
      { day: 'Tuesday', periods: ['09:15 - Math 10A (Room 301)', '11:00 - Remedial Math', '01:30 - Math 10B (Room 302)'] },
      { day: 'Wednesday', periods: ['08:30 - Math 10B (Room 302)', '10:45 - Math 10A (Room 301)', '02:00 - Doubt Clearing'] },
      { day: 'Thursday', periods: ['09:15 - Math 10A (Room 301)', '11:45 - Math 10B (Room 302)', '01:30 - Curriculum Committee'] },
      { day: 'Friday', periods: ['08:30 - Weekly Unit Test', '10:45 - Math 10A (Room 301)', '12:30 - Faculty Meeting'] }
    ];

    res.json({
      success: true,
      data: {
        employee: {
          ...employee.toObject(),
          fullName: user ? `${user.firstName} ${user.lastName}`.trim() : 'Senior Faculty',
          email: user?.email,
          phone: user?.phone
        },
        documents,
        leaveApplications,
        leaveBalance: {
          casualLeave: 8,
          medicalLeave: 10,
          earnedLeave: 15,
          totalAvailable: 33
        },
        weeklySchedule
      }
    });
  } catch (error) {
    next(error);
  }
};

export const createTeacher = async (req, res, next) => {
  try {
    const {
      firstName,
      lastName,
      email,
      phone,
      designation = 'Senior PGT Teacher',
      department = 'Academics',
      qualification,
      experienceYears = 5,
      specialization,
      employmentType = 'Full-Time',
      basicSalary = 45000
    } = req.body;

    const schoolId = req.schoolId;
    const branchId = req.branchId;

    // 1. Create User
    const user = await User.create({
      schoolId,
      branchId,
      firstName,
      lastName,
      email: email.toLowerCase().trim(),
      phone,
      passwordHash: await hashPassword('Teacher@123'),
      role: ROLES.TEACHER,
      isActive: true
    });

    // 2. Generate Employee Code
    const count = await Employee.countDocuments({ schoolId });
    const employeeCode = `EMP-T-${String(count + 101).padStart(3, '0')}`;

    // 3. Create Employee
    const employee = await Employee.create({
      schoolId,
      branchId,
      userId: user._id,
      employeeCode,
      designation,
      department,
      qualification,
      experienceYears: Number(experienceYears),
      specialization,
      employmentType,
      employmentStatus: 'Active',
      joiningDate: new Date().toISOString().split('T')[0],
      salaryStructure: {
        basicSalary: Number(basicSalary),
        hra: Math.round(Number(basicSalary) * 0.4),
        da: Math.round(Number(basicSalary) * 0.2),
        allowances: 3000,
        pfDeduction: Math.round(Number(basicSalary) * 0.12),
        tdsDeduction: 2000,
        netSalary: Math.round(Number(basicSalary) * 1.48)
      }
    });

    res.status(201).json({
      success: true,
      message: `Faculty registered successfully with Employee Code ${employeeCode}`,
      data: employee
    });
  } catch (error) {
    next(error);
  }
};

export const uploadEmployeeDocument = async (req, res, next) => {
  try {
    const { employeeId } = req.params;
    const { documentType, documentName } = req.body;

    const file = req.file;
    const fileUrl = file ? `/uploads/documents/${file.filename}` : '/uploads/documents/sample_degree.pdf';

    const doc = await EmployeeDocument.create({
      schoolId: req.schoolId,
      employeeId,
      documentType: documentType || 'Degree_Certificate',
      documentName: documentName || (file ? file.originalname : 'Institutional Certificate'),
      fileUrl,
      fileType: file ? file.mimetype : 'application/pdf',
      fileSize: file ? file.size : 200000,
      verificationStatus: 'Approved'
    });

    res.status(201).json({
      success: true,
      message: 'Staff document saved successfully.',
      data: doc
    });
  } catch (error) {
    next(error);
  }
};

