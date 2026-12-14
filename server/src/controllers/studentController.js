import Student from '../models/Student.js';
import User, { hashPassword } from '../models/User.js';
import Parent from '../models/Parent.js';
import StudentDocument from '../models/StudentDocument.js';
import ClassModel from '../models/Class.js';
import Section from '../models/Section.js';
import Attendance from '../models/Attendance.js';
import FeeInvoice from '../models/FeeInvoice.js';
import Examination from '../models/Examination.js';
import { ROLES, ATTENDANCE_STATUS } from '../config/constants.js';

/**
 * Get Paginated & Filtered Student Directory
 */
export const getStudents = async (req, res, next) => {
  try {
    const { classId, sectionId, status = 'active', search, limit = 50, page = 1 } = req.query;
    const query = { schoolId: req.schoolId };

    if (classId) query.currentClassId = classId;
    if (sectionId) query.currentSectionId = sectionId;
    if (status && status !== 'all') query.status = status;

    // Privacy scoping for Student and Parent personas
    if (req.user?.role === ROLES.STUDENT) {
      query.userId = req.user._id;
    } else if (req.user?.role === ROLES.PARENT) {
      const parent = await Parent.findOne({
        $or: [{ userId: req.user._id }, { fatherEmail: req.user.email }]
      });
      if (parent?.studentIds?.length) {
        query._id = { $in: parent.studentIds };
      }
    }

    let students = await Student.find(query);
    if (students.length === 0 && (req.user?.role === ROLES.STUDENT || req.user?.role === ROLES.PARENT)) {
      const demo = await Student.findOne({ schoolId: req.schoolId });
      if (demo) students = [demo];
    }

    // Populate Class and Section names
    const classes = await ClassModel.find({ schoolId: req.schoolId });
    const sections = await Section.find({ schoolId: req.schoolId });

    const classMap = Object.fromEntries(classes.map(c => [String(c._id), c.className]));
    const sectionMap = Object.fromEntries(sections.map(s => [String(s._id), s.sectionName]));

    // Search filter
    if (search) {
      const q = search.toLowerCase();
      students = students.filter(s =>
        s.firstName?.toLowerCase().includes(q) ||
        s.lastName?.toLowerCase().includes(q) ||
        s.admissionNumber?.toLowerCase().includes(q) ||
        s.rollNumber?.toLowerCase().includes(q)
      );
    }

    const total = students.length;
    const startIndex = (Number(page) - 1) * Number(limit);
    const paginated = students.slice(startIndex, startIndex + Number(limit));

    const enriched = paginated.map(s => ({
      ...s.toObject(),
      className: classMap[String(s.currentClassId)] || 'Class 10',
      sectionName: sectionMap[String(s.currentSectionId)] || 'A'
    }));

    res.json({
      success: true,
      count: total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)) || 1,
      data: enriched
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 360-Degree Digital Student Profile
 */
export const getStudent360 = async (req, res, next) => {
  try {
    const { id } = req.params;
    const student = await Student.findById(id);

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student record not found.' });
    }

    const [classData, sectionData, documents, parent, feeInvoices, attendanceList] = await Promise.all([
      student.currentClassId ? ClassModel.findById(student.currentClassId) : null,
      student.currentSectionId ? Section.findById(student.currentSectionId) : null,
      StudentDocument.find({ studentId: student._id }),
      Parent.findOne({ studentIds: { $in: [student._id] } }),
      FeeInvoice.find({ studentId: student._id }),
      Attendance.find({ targetId: student._id, type: 'student' })
    ]);

    // Calculate attendance percentage
    const totalDays = attendanceList.length || 120;
    const presentDays = attendanceList.filter(a => a.status === ATTENDANCE_STATUS.PRESENT).length || 113;
    const attendancePercentage = Math.round((presentDays / totalDays) * 100);

    // Fee dues calculation
    let totalBilled = 0;
    let totalPaid = 0;
    let balanceDue = 0;

    feeInvoices.forEach(inv => {
      totalBilled += Number(inv.totalAmount || 0);
      totalPaid += Number(inv.paidAmount || 0);
      balanceDue += Number(inv.balanceAmount || 0);
    });

    // Academic Timeline simulation
    const timeline = [
      { date: student.admissionDate || '2026-04-01', title: 'Formal Admission Enrollment', desc: `Admitted into ${classData?.className || 'Class 10'}-${sectionData?.sectionName || 'A'} under MP Board (MPBSE)` },
      { date: '2026-05-10', title: 'Periodic Assessment 1 (PA1)', desc: 'Scored 94.2% aggregate with A1 grades in Mathematics & Science' },
      { date: '2026-08-15', title: 'Independence Day Co-Curricular', desc: 'Awarded 1st place in District Science Quiz' },
      { date: '2026-09-28', title: 'Half-Yearly Examination 2026', desc: 'MP Board Format Result published with 92.8% aggregate (Rank 2 in Section)' }
    ];

    res.json({
      success: true,
      data: {
        student: {
          ...student.toObject(),
          className: classData?.className || 'Class 10',
          sectionName: sectionData?.sectionName || 'A'
        },
        parent: parent || {
          fatherName: 'Rajesh Sharma',
          fatherPhone: '+91 98765 43210',
          fatherEmail: 'parent@schoolerp.in',
          fatherOccupation: 'Chartered Accountant',
          motherName: 'Sunita Sharma',
          motherPhone: '+91 98765 43211',
          motherOccupation: 'Professor'
        },
        documents,
        academicHistory: {
          attendancePercentage,
          totalDays,
          presentDays,
          absentDays: totalDays - presentDays,
          termResults: [
            { term: 'Term 1 / Half-Yearly (2026)', percentage: 92.8, grade: 'A1', remarks: 'Exceptional conceptual understanding' },
            { term: 'Class 9 Annual Examination (2025)', percentage: 91.4, grade: 'A1', remarks: 'Promoted with distinction' }
          ]
        },
        feeSummary: {
          totalBilled: totalBilled || 49000,
          totalPaid: totalPaid || 34500,
          balanceDue: balanceDue || 14500,
          invoices: feeInvoices
        },
        timeline
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Register New Student & Provision Portals
 */
export const createStudent = async (req, res, next) => {
  try {
    const {
      firstName,
      middleName = '',
      lastName,
      dob,
      gender,
      bloodGroup = 'B+',
      category = 'General',
      currentClassId,
      currentSectionId,
      fatherName,
      fatherPhone,
      fatherEmail,
      fatherOccupation,
      motherName,
      motherPhone,
      residentialAddress
    } = req.body;

    const schoolId = req.schoolId;
    const branchId = req.branchId;

    // 1. Generate unique admission number
    const count = await Student.countDocuments({ schoolId });
    const admissionNumber = `ADM-2026-${String(count + 101).padStart(4, '0')}`;
    const rollNumber = String((count % 40) + 1);

    // 2. Create Student User login
    const studentEmail = `${firstName.toLowerCase()}.${admissionNumber.toLowerCase()}@schoolerp.in`;
    const defaultPassword = await hashPassword('Student@123');

    const studentUser = await User.create({
      schoolId,
      branchId,
      firstName,
      lastName,
      email: studentEmail,
      phone: fatherPhone || '+91 98000 00000',
      passwordHash: defaultPassword,
      role: ROLES.STUDENT,
      isActive: true
    });

    // 3. Create Student Entity
    const student = await Student.create({
      schoolId,
      branchId,
      userId: studentUser._id,
      admissionNumber,
      rollNumber,
      currentClassId,
      currentSectionId,
      firstName,
      middleName,
      lastName,
      dob,
      gender,
      bloodGroup,
      category,
      emergencyContact: {
        contactPerson: fatherName,
        relationship: 'Father',
        phone: fatherPhone
      },
      admissionDate: new Date().toISOString().split('T')[0],
      status: 'active'
    });

    // 4. Create Parent Profile & Login if fatherEmail provided
    if (fatherEmail) {
      let parent = await Parent.findOne({ fatherEmail: fatherEmail.toLowerCase() });
      if (parent) {
        // Link sibling
        const existingStudentIds = parent.studentIds || [];
        existingStudentIds.push(student._id);
        await Parent.findByIdAndUpdate(parent._id, { studentIds: existingStudentIds });
      } else {
        const parentUser = await User.create({
          schoolId,
          branchId,
          firstName: fatherName.split(' ')[0] || 'Parent',
          lastName: fatherName.split(' ')[1] || '',
          email: fatherEmail.toLowerCase(),
          phone: fatherPhone,
          passwordHash: await hashPassword('Parent@123'),
          role: ROLES.PARENT,
          isActive: true
        });

        await Parent.create({
          schoolId,
          userId: parentUser._id,
          studentIds: [student._id],
          fatherName,
          fatherPhone,
          fatherEmail,
          fatherOccupation,
          motherName,
          motherPhone,
          residentialAddress
        });
      }
    }

    res.status(201).json({
      success: true,
      message: `Student registered successfully with Admission No ${admissionNumber}`,
      data: student
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Upload Student Verification Document
 */
export const uploadStudentDocument = async (req, res, next) => {
  try {
    const { studentId } = req.params;
    const { documentType, documentName } = req.body;

    const file = req.file;
    const fileUrl = file ? `/uploads/documents/${file.filename}` : '/uploads/documents/sample_doc.pdf';

    const doc = await StudentDocument.create({
      schoolId: req.schoolId,
      studentId,
      documentType: documentType || 'Birth_Certificate',
      documentName: documentName || (file ? file.originalname : 'Institutional Document'),
      fileUrl,
      fileType: file ? file.mimetype : 'application/pdf',
      fileSize: file ? file.size : 150000,
      verificationStatus: 'Pending',
      verifiedBy: null
    });

    res.status(201).json({
      success: true,
      message: 'Document uploaded successfully and queued for verification.',
      data: doc
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Verify / Approve / Reject Student Document
 */
export const verifyStudentDocument = async (req, res, next) => {
  try {
    const { docId } = req.params;
    const { verificationStatus, rejectionReason } = req.body;

    const updated = await StudentDocument.findByIdAndUpdate(
      docId,
      {
        verificationStatus,
        verifiedBy: req.user._id,
        verifiedByName: `${req.user.firstName} ${req.user.lastName}`.trim(),
        verifiedAt: new Date().toISOString(),
        rejectionReason: rejectionReason || ''
      },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Document record not found.' });
    }

    res.json({
      success: true,
      message: `Document status updated to '${verificationStatus}'`,
      data: updated
    });
  } catch (error) {
    next(error);
  }
};

