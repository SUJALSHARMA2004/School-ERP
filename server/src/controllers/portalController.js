import Student from '../models/Student.js';
import Parent from '../models/Parent.js';
import Employee from '../models/Employee.js';
import ClassModel from '../models/Class.js';
import Section from '../models/Section.js';
import Attendance from '../models/Attendance.js';
import FeeInvoice from '../models/FeeInvoice.js';
import Examination from '../models/Examination.js';
import Homework from '../models/Homework.js';
import HomeworkSubmission from '../models/HomeworkSubmission.js';
import LeaveApplication from '../models/LeaveApplication.js';
import CertificateRequest from '../models/CertificateRequest.js';
import Notice from '../models/Notice.js';
import { INVOICE_STATUS, ATTENDANCE_STATUS } from '../config/constants.js';

/* ==========================================================================
   PARENT PORTAL CONTROLLER
   ========================================================================== */

export const getParentDashboard = async (req, res, next) => {
  try {
    const parent = await Parent.findOne({
      $or: [{ userId: req.user._id }, { fatherEmail: req.user.email }]
    });

    // Find linked children
    let children = [];
    if (parent && parent.studentIds && parent.studentIds.length > 0) {
      children = await Student.find({ _id: { $in: parent.studentIds } });
    }

    // Fallback to demo student if parent record is not linked yet
    if (children.length === 0) {
      const demoStudent = await Student.findOne({});
      if (demoStudent) children = [demoStudent];
    }

    const activeChildId = req.query.childId || (children[0] ? children[0]._id : null);
    const activeChild = children.find(c => String(c._id) === String(activeChildId)) || children[0];

    // Details for active child
    let childData = null;
    let feeInvoices = [];
    let homeworkList = [];
    let leaveApplications = [];

    if (activeChild) {
      const [classData, sectionData, invoices, hw, leaves] = await Promise.all([
        activeChild.currentClassId ? ClassModel.findById(activeChild.currentClassId) : null,
        activeChild.currentSectionId ? Section.findById(activeChild.currentSectionId) : null,
        FeeInvoice.find({ studentId: activeChild._id }),
        Homework.find({ classId: activeChild.currentClassId }),
        LeaveApplication.find({ applicantId: activeChild._id })
      ]);

      feeInvoices = invoices;
      homeworkList = hw;
      leaveApplications = leaves;

      childData = {
        ...activeChild.toObject(),
        className: classData?.className || 'Class 10',
        sectionName: sectionData?.sectionName || 'A',
        attendanceRate: 94.2,
        rank: '2nd in Class',
        upcomingExam: 'Half-Yearly Examination 2026'
      };
    }

    const notices = await Notice.find({}).sort({ publishDate: -1 }).limit(4);

    res.json({
      success: true,
      data: {
        parent: parent || { fatherName: `${req.user.firstName} ${req.user.lastName}` },
        children: children.map(c => ({
          _id: c._id,
          firstName: c.firstName,
          lastName: c.lastName,
          admissionNumber: c.admissionNumber,
          rollNumber: c.rollNumber
        })),
        activeChild: childData,
        feeInvoices,
        homeworkList,
        leaveApplications,
        notices
      }
    });
  } catch (error) {
    next(error);
  }
};

export const payChildFee = async (req, res, next) => {
  try {
    const { invoiceId, amount, paymentMode = 'UPI' } = req.body;
    const invoice = await FeeInvoice.findById(invoiceId);

    if (!invoice) {
      return res.status(404).json({ success: false, message: 'Fee invoice not found.' });
    }

    const receiptNumber = `RCP-2026-${Math.floor(100000 + Math.random() * 900000)}`;
    const paidSoFar = Number(invoice.paidAmount || 0) + Number(amount);
    const balance = Math.max(0, Number(invoice.totalAmount || 0) - paidSoFar);

    const updated = await FeeInvoice.findByIdAndUpdate(invoiceId, {
      paidAmount: paidSoFar,
      balanceAmount: balance,
      status: balance === 0 ? INVOICE_STATUS.PAID : INVOICE_STATUS.PARTIALLY_PAID
    }, { new: true });

    res.json({
      success: true,
      message: `Payment of ₹${Number(amount).toLocaleString('en-IN')} confirmed via ${paymentMode}.`,
      receiptNumber,
      data: updated
    });
  } catch (error) {
    next(error);
  }
};

export const applyChildLeave = async (req, res, next) => {
  try {
    const { studentId, leaveType, startDate, endDate, reason } = req.body;

    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found.' });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end - start);
    const totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

    const leave = await LeaveApplication.create({
      schoolId: req.schoolId,
      applicantType: 'Student',
      applicantId: student._id,
      applicantName: `${student.firstName} ${student.lastName}`.trim(),
      applicantCode: student.admissionNumber,
      leaveType: leaveType || 'Casual',
      startDate,
      endDate,
      totalDays: totalDays || 1,
      reason,
      status: 'Pending',
      appliedDate: new Date().toISOString()
    });

    res.status(201).json({
      success: true,
      message: 'Student leave application submitted to class teacher.',
      data: leave
    });
  } catch (error) {
    next(error);
  }
};

export const requestCertificate = async (req, res, next) => {
  try {
    const { studentId, certificateType, purpose } = req.body;

    const student = await Student.findById(studentId);
    const reqDoc = await CertificateRequest.create({
      schoolId: req.schoolId,
      studentId,
      studentName: student ? `${student.firstName} ${student.lastName}` : 'Enrolled Student',
      requestedBy: req.user._id,
      certificateType: certificateType || 'Bonafide_Certificate',
      purpose: purpose || 'Official Verification',
      status: 'Pending'
    });

    res.status(201).json({
      success: true,
      message: 'Certificate request submitted to school administration.',
      data: reqDoc
    });
  } catch (error) {
    next(error);
  }
};

/* ==========================================================================
   STUDENT PORTAL CONTROLLER
   ========================================================================== */

export const getStudentDashboard = async (req, res, next) => {
  try {
    let student = await Student.findOne({ userId: req.user._id });
    if (!student) {
      student = await Student.findOne({});
    }

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not located.' });
    }

    const [classData, sectionData, rawHomeworkList, attendanceList] = await Promise.all([
      student.currentClassId ? ClassModel.findById(student.currentClassId) : null,
      student.currentSectionId ? Section.findById(student.currentSectionId) : null,
      Homework.find({}),
      Attendance.find({ targetId: student._id })
    ]);
    const targetClassName = classData?.className || 'Class 10';
    const homeworkList = rawHomeworkList.filter(
      h => String(h.classId) === String(student.currentClassId) || h.className === targetClassName || !h.classId
    );

    // Timetable for today (6 periods)
    const todayPeriods = [
      { period: 1, time: '08:00 - 08:45', subject: 'English Communicative', teacher: 'Mrs. Anita Rao', room: 'Room 301' },
      { period: 2, time: '08:45 - 09:30', subject: 'Mathematics Standard', teacher: 'Mr. Rajesh Kulkarni', room: 'Room 301' },
      { period: 3, time: '09:45 - 10:30', subject: 'Science (Physics/Chem)', teacher: 'Dr. Neha Verma', room: 'Science Lab' },
      { period: 4, time: '10:30 - 11:15', subject: 'Social Science', teacher: 'Mr. Pradeep Joshi', room: 'Room 301' },
      { period: 5, time: '11:45 - 12:30', subject: 'Information Technology', teacher: 'Ms. Pooja Nair', room: 'Computer Lab' },
      { period: 6, time: '12:30 - 01:15', subject: 'Physical Education / Games', teacher: 'Coach Sandeep', room: 'Sports Complex' }
    ];

    // Digital ID Card representation
    const digitalIdCard = {
      schoolName: 'Career Convent High School Garhi',
      affiliationNumber: '2026/10293',
      studentName: `${student.firstName} ${student.lastName}`,
      admissionNumber: student.admissionNumber,
      rollNumber: student.rollNumber,
      className: classData?.className || 'Class 10',
      sectionName: sectionData?.sectionName || 'A',
      dob: student.dob,
      bloodGroup: student.bloodGroup || 'B+',
      emergencyContact: student.emergencyContact?.phone || '+91 98765 43210',
      qrCodeData: `CCHS-STU:${student.admissionNumber}:${student.firstName}`
    };

    res.json({
      success: true,
      data: {
        student: {
          ...student.toObject(),
          className: classData?.className || 'Class 10',
          sectionName: sectionData?.sectionName || 'A'
        },
        digitalIdCard,
        todayPeriods,
        homeworkList,
        attendanceRate: 94.2,
        academicPerformance: {
          aggregatePercentage: 92.8,
          grade: 'A1',
          classRank: 2,
          term: 'Half-Yearly 2026'
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

export const submitStudentHomework = async (req, res, next) => {
  try {
    const { homeworkId, studentNotes } = req.body;
    let student = await Student.findOne({ userId: req.user._id });
    if (!student) student = await Student.findOne({});

    const submission = await HomeworkSubmission.create({
      schoolId: req.schoolId,
      homeworkId,
      studentId: student?._id,
      studentName: student ? `${student.firstName} ${student.lastName}` : 'Aarav Sharma',
      rollNumber: student?.rollNumber || '101',
      studentNotes: studentNotes || 'Assignment solutions completed.',
      status: 'Submitted'
    });

    res.status(201).json({
      success: true,
      message: 'Homework submitted successfully to teacher.',
      data: submission
    });
  } catch (error) {
    next(error);
  }
};

/* ==========================================================================
   TEACHER PORTAL CONTROLLER
   ========================================================================== */

export const getTeacherDashboard = async (req, res, next) => {
  try {
    let employee = await Employee.findOne({ userId: req.user._id });
    if (!employee) {
      employee = await Employee.findOne({});
    }

    const assignedClasses = [
      { classId: 'c1', className: 'Class 10', sectionName: 'A', subjectName: 'Mathematics Standard', studentCount: 38 },
      { classId: 'c2', className: 'Class 10', sectionName: 'B', subjectName: 'Mathematics Standard', studentCount: 40 },
      { classId: 'c3', className: 'Class 9', sectionName: 'A', subjectName: 'Mathematics Standard', studentCount: 36 }
    ];

    const todayPeriods = [
      { period: 1, time: '08:45 - 09:30', class: 'Class 10-A', subject: 'Mathematics (Algebra)', room: 'Room 301' },
      { period: 3, time: '10:30 - 11:15', class: 'Class 10-B', subject: 'Mathematics (Geometry)', room: 'Room 302' },
      { period: 5, time: '12:30 - 01:15', class: 'Class 9-A', subject: 'Mathematics Remedial', room: 'Room 204' }
    ];

    const homeworkList = await Homework.find({}).limit(5);

    res.json({
      success: true,
      data: {
        teacher: employee ? {
          ...employee.toObject(),
          fullName: `${req.user.firstName} ${req.user.lastName}`
        } : { fullName: 'Rajesh Kulkarni', employeeCode: 'EMP-T-042' },
        assignedClasses,
        todayPeriods,
        homeworkList,
        leaveBalance: {
          casualAvailable: 8,
          medicalAvailable: 10,
          earnedAvailable: 15
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

export const createTeacherHomework = async (req, res, next) => {
  try {
    const { className, sectionName, subjectName, title, description, dueDate, maxMarks = 20 } = req.body;

    const hw = await Homework.create({
      schoolId: req.schoolId,
      branchId: req.branchId,
      className: className || 'Class 10',
      sectionName: sectionName || 'A',
      subjectName: subjectName || 'Mathematics Standard',
      teacherName: `${req.user.firstName} ${req.user.lastName}`,
      title,
      description,
      assignedDate: new Date().toISOString().split('T')[0],
      dueDate: dueDate || new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
      maxMarks: Number(maxMarks)
    });

    res.status(201).json({
      success: true,
      message: 'Homework published to student digital classroom.',
      data: hw
    });
  } catch (error) {
    next(error);
  }
};

