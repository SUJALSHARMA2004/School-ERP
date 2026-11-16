import AdmissionInquiry from '../models/AdmissionInquiry.js';
import Student from '../models/Student.js';
import Parent from '../models/Parent.js';
import User, { hashPassword } from '../models/User.js';
import FeeInvoice from '../models/FeeInvoice.js';
import ClassModel from '../models/Class.js';
import Section from '../models/Section.js';
import { ROLES, INVOICE_STATUS } from '../config/constants.js';

/**
 * Get Admission Inquiries with Filters & Pipeline Stages
 */
export const getInquiries = async (req, res, next) => {
  try {
    const { status, search, limit = 50, page = 1 } = req.query;
    const query = { schoolId: req.schoolId };

    if (status && status !== 'all') {
      query.status = status;
    }

    let inquiries = await AdmissionInquiry.find(query);

    if (search) {
      const q = search.toLowerCase();
      inquiries = inquiries.filter(inq =>
        inq.studentName?.toLowerCase().includes(q) ||
        inq.parentName?.toLowerCase().includes(q) ||
        inq.phone?.includes(q) ||
        inq.inquiryNumber?.toLowerCase().includes(q)
      );
    }

    const total = inquiries.length;
    const startIndex = (Number(page) - 1) * Number(limit);
    const paginated = inquiries.slice(startIndex, startIndex + Number(limit));

    res.json({
      success: true,
      count: total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)) || 1,
      data: paginated
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Register New Admission Inquiry
 */
export const createInquiry = async (req, res, next) => {
  try {
    const {
      parentName,
      email,
      phone,
      studentName,
      dob,
      gender = 'Male',
      applyingForClass = 'Class 10',
      previousSchool = '',
      source = 'Website Enquiry',
      notes = ''
    } = req.body;

    const count = await AdmissionInquiry.countDocuments({ schoolId: req.schoolId });
    const inquiryNumber = `INQ-2026-${String(count + 101).padStart(4, '0')}`;

    const inquiry = await AdmissionInquiry.create({
      schoolId: req.schoolId,
      branchId: req.branchId,
      inquiryNumber,
      parentName,
      email: email ? email.toLowerCase().trim() : '',
      phone,
      studentName,
      dob,
      gender,
      applyingForClass,
      previousSchool,
      source,
      status: 'New',
      notes
    });

    res.status(201).json({
      success: true,
      message: `Admission enquiry ${inquiryNumber} registered successfully.`,
      data: inquiry
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Advance Inquiry Pipeline Stage (Test Scheduled, Approved, Rejected)
 */
export const updateInquiryStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, entranceTestScore, interviewRemarks, rejectionReason, notes } = req.body;

    const updated = await AdmissionInquiry.findByIdAndUpdate(
      id,
      {
        ...(status && { status }),
        ...(entranceTestScore !== undefined && { entranceTestScore }),
        ...(interviewRemarks && { interviewRemarks }),
        ...(rejectionReason && { rejectionReason }),
        ...(notes && { notes })
      },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Inquiry record not found.' });
    }

    res.json({
      success: true,
      message: `Enquiry status updated to '${status}'.`,
      data: updated
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Convert Approved Inquiry to Enrolled Student
 */
export const convertInquiryToAdmission = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { classId, sectionId } = req.body;

    const inquiry = await AdmissionInquiry.findById(id);
    if (!inquiry) {
      return res.status(404).json({ success: false, message: 'Inquiry record not found.' });
    }

    const schoolId = req.schoolId;
    const branchId = req.branchId;

    // 1. Generate unique Admission Number
    const studentCount = await Student.countDocuments({ schoolId });
    const admissionNumber = `ADM-2026-${String(studentCount + 101).padStart(4, '0')}`;
    const rollNumber = String((studentCount % 40) + 1);

    // 2. Create Student User login
    const firstName = inquiry.studentName.split(' ')[0] || 'Student';
    const lastName = inquiry.studentName.split(' ').slice(1).join(' ') || 'Enrolled';
    const studentEmail = `${firstName.toLowerCase()}.${admissionNumber.toLowerCase()}@schoolerp.in`;

    const studentUser = await User.create({
      schoolId,
      branchId,
      firstName,
      lastName,
      email: studentEmail,
      phone: inquiry.phone,
      passwordHash: await hashPassword('Student@123'),
      role: ROLES.STUDENT,
      isActive: true
    });

    // 3. Create Student Record
    const student = await Student.create({
      schoolId,
      branchId,
      userId: studentUser._id,
      admissionNumber,
      rollNumber,
      currentClassId: classId || null,
      currentSectionId: sectionId || null,
      firstName,
      lastName,
      dob: inquiry.dob || '2011-05-15',
      gender: inquiry.gender || 'Male',
      emergencyContact: {
        contactPerson: inquiry.parentName,
        relationship: 'Parent',
        phone: inquiry.phone
      },
      admissionDate: new Date().toISOString().split('T')[0],
      status: 'active'
    });

    // 4. Create Parent Profile
    if (inquiry.email) {
      let parent = await Parent.findOne({ fatherEmail: inquiry.email.toLowerCase() });
      if (parent) {
        const studentIds = parent.studentIds || [];
        studentIds.push(student._id);
        await Parent.findByIdAndUpdate(parent._id, { studentIds });
      } else {
        const parentUser = await User.create({
          schoolId,
          branchId,
          firstName: inquiry.parentName.split(' ')[0] || 'Parent',
          lastName: inquiry.parentName.split(' ').slice(1).join(' ') || '',
          email: inquiry.email.toLowerCase(),
          phone: inquiry.phone,
          passwordHash: await hashPassword('Parent@123'),
          role: ROLES.PARENT,
          isActive: true
        });

        await Parent.create({
          schoolId,
          userId: parentUser._id,
          studentIds: [student._id],
          fatherName: inquiry.parentName,
          fatherPhone: inquiry.phone,
          fatherEmail: inquiry.email.toLowerCase(),
          residentialAddress: 'Institutional Campus Quarters / Local Residence'
        });
      }
    }

    // 5. Generate Initial Admission & Tuition Fee Invoice
    const invoiceNumber = `INV-2026-ADM-${String(studentCount + 101).padStart(4, '0')}`;
    await FeeInvoice.create({
      schoolId,
      branchId,
      studentId: student._id,
      invoiceNumber,
      billingCycle: 'Admission & Term 1 Invoicing',
      lineItems: [
        { feeHeadName: 'One-Time Admission & Registration Fee', originalAmount: 15000, discountAmount: 0, payableAmount: 15000 },
        { feeHeadName: 'Tuition Fee (Quarter 1)', originalAmount: 18000, discountAmount: 0, payableAmount: 18000 }
      ],
      totalAmount: 33000,
      paidAmount: 0,
      balanceAmount: 33000,
      dueDate: new Date(Date.now() + 86400000 * 15).toISOString().split('T')[0],
      status: INVOICE_STATUS.UNPAID
    });

    // 6. Mark Inquiry as Admitted
    await AdmissionInquiry.findByIdAndUpdate(inquiry._id, {
      status: 'Admitted',
      notes: `${inquiry.notes} • Converted to official admission #${admissionNumber}`
    });

    res.status(201).json({
      success: true,
      message: `Enquiry converted into enrolled student with Admission Number ${admissionNumber}.`,
      data: {
        admissionNumber,
        studentId: student._id,
        studentName: `${firstName} ${lastName}`,
        email: studentEmail
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Admission Pipeline Conversion Telemetry & Analytics
 */
export const getAdmissionFunnelStats = async (req, res, next) => {
  try {
    const all = await AdmissionInquiry.find({ schoolId: req.schoolId });

    let newCount = 0;
    let contactedCount = 0;
    let testScheduledCount = 0;
    let approvedCount = 0;
    let admittedCount = 0;
    let rejectedCount = 0;

    all.forEach(i => {
      if (i.status === 'New') newCount++;
      else if (i.status === 'Contacted') contactedCount++;
      else if (i.status === 'Test_Scheduled') testScheduledCount++;
      else if (i.status === 'Approved') approvedCount++;
      else if (i.status === 'Admitted') admittedCount++;
      else if (i.status === 'Rejected') rejectedCount++;
    });

    const total = all.length || 1;
    const conversionRate = Math.round((admittedCount / total) * 100);

    res.json({
      success: true,
      metrics: {
        totalInquiries: all.length,
        newCount,
        contactedCount,
        testScheduledCount,
        approvedCount,
        admittedCount,
        rejectedCount,
        conversionRate
      }
    });
  } catch (error) {
    next(error);
  }
};

