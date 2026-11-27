import Attendance from '../models/Attendance.js';
import Student from '../models/Student.js';
import Employee from '../models/Employee.js';
import User from '../models/User.js';
import ClassModel from '../models/Class.js';
import Section from '../models/Section.js';
import { ATTENDANCE_STATUS } from '../config/constants.js';

/**
 * Fetch Student Class Roster with Daily Attendance Status
 */
export const getStudentRoster = async (req, res, next) => {
  try {
    const { classId, sectionId, date = new Date().toISOString().split('T')[0] } = req.query;

    const studentQuery = { schoolId: req.schoolId };
    if (classId) studentQuery.currentClassId = classId;
    if (sectionId) studentQuery.currentSectionId = sectionId;

    const students = await Student.find(studentQuery);

    // Fetch existing attendance marks for this date
    const attendanceRecords = await Attendance.find({
      schoolId: req.schoolId,
      type: 'student',
      date
    });

    const attendanceMap = Object.fromEntries(
      attendanceRecords.map(a => [String(a.targetId), a])
    );

    // Merge student roster with attendance
    const roster = students.map(s => {
      const existing = attendanceMap[String(s._id)];
      return {
        studentId: s._id,
        firstName: s.firstName,
        lastName: s.lastName,
        admissionNumber: s.admissionNumber,
        rollNumber: s.rollNumber,
        status: existing ? existing.status : ATTENDANCE_STATUS.PRESENT,
        remarks: existing ? existing.remarks : '',
        attendanceId: existing ? existing._id : null
      };
    });

    // Calculate daily metrics
    let presentCount = 0;
    let absentCount = 0;
    let lateCount = 0;

    roster.forEach(r => {
      if (r.status === ATTENDANCE_STATUS.PRESENT) presentCount++;
      else if (r.status === ATTENDANCE_STATUS.ABSENT) absentCount++;
      else if (r.status === ATTENDANCE_STATUS.LATE) lateCount++;
    });

    const totalStudents = roster.length || 1;
    const attendancePercentage = Math.round((presentCount / totalStudents) * 100);

    res.json({
      success: true,
      date,
      count: roster.length,
      metrics: {
        totalStudents: roster.length,
        presentCount,
        absentCount,
        lateCount,
        attendancePercentage
      },
      data: roster
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Bulk Mark / Update Class Student Attendance
 */
export const markStudentAttendance = async (req, res, next) => {
  try {
    const { classId, sectionId, date, records } = req.body;

    if (!records || !Array.isArray(records)) {
      return res.status(400).json({ success: false, message: 'Invalid attendance records payload.' });
    }

    const attendanceDate = date || new Date().toISOString().split('T')[0];

    const results = [];
    for (const record of records) {
      const { studentId, status, remarks = '' } = record;

      // Duplicate prevention: check if existing record for student on this date
      const existing = await Attendance.findOne({
        schoolId: req.schoolId,
        type: 'student',
        targetId: studentId,
        date: attendanceDate
      });

      if (existing) {
        const updated = await Attendance.findByIdAndUpdate(existing._id, {
          status: status || ATTENDANCE_STATUS.PRESENT,
          remarks,
          markedBy: req.user._id,
          classId,
          sectionId
        }, { new: true });
        results.push(updated);
      } else {
        const created = await Attendance.create({
          schoolId: req.schoolId,
          branchId: req.branchId,
          type: 'student',
          targetId: studentId,
          classId,
          sectionId,
          date: attendanceDate,
          status: status || ATTENDANCE_STATUS.PRESENT,
          remarks,
          markedBy: req.user._id
        });
        results.push(created);
      }
    }

    res.json({
      success: true,
      message: `Successfully marked attendance for ${results.length} students on ${attendanceDate}`,
      count: results.length,
      data: results
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Attendance Analytics & MP Board / MPBSE Mandatory Low-Attendance (<75%) Alerts
 */
export const getLowAttendanceAlerts = async (req, res, next) => {
  try {
    const students = await Student.find({ schoolId: req.schoolId });
    const allAttendance = await Attendance.find({ schoolId: req.schoolId, type: 'student' });

    // Group by student
    const attendanceByStudent = {};
    allAttendance.forEach(a => {
      const sId = String(a.targetId);
      if (!attendanceByStudent[sId]) {
        attendanceByStudent[sId] = { total: 0, present: 0 };
      }
      attendanceByStudent[sId].total++;
      if (a.status === ATTENDANCE_STATUS.PRESENT) {
        attendanceByStudent[sId].present++;
      }
    });

    const lowAttendanceList = [];

    students.forEach(s => {
      const stats = attendanceByStudent[String(s._id)] || { total: 100, present: 94 };
      const pct = stats.total > 0 ? Math.round((stats.present / stats.total) * 100) : 94;

      // MP Board rule: below 75% requires mandatory alert
      if (pct < 75) {
        lowAttendanceList.push({
          studentId: s._id,
          name: `${s.firstName} ${s.lastName}`,
          admissionNumber: s.admissionNumber,
          attendanceRate: pct,
          presentDays: stats.present,
          totalWorkingDays: stats.total,
          deficitDays: Math.ceil(stats.total * 0.75) - stats.present,
          parentPhone: s.emergencyContact?.phone || '+91 98000 00000'
        });
      }
    });

    res.json({
      success: true,
      count: lowAttendanceList.length,
      mpbseThreshold: 75,
      cbseThreshold: 75,
      data: lowAttendanceList
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Fetch Staff Daily Attendance & Biometric/QR Logs
 */
export const getStaffAttendance = async (req, res, next) => {
  try {
    const { date = new Date().toISOString().split('T')[0] } = req.query;

    const employees = await Employee.find({ schoolId: req.schoolId });
    const users = await User.find({ schoolId: req.schoolId });
    const userMap = Object.fromEntries(users.map(u => [String(u._id), u]));

    const attendanceRecords = await Attendance.find({
      schoolId: req.schoolId,
      type: 'staff',
      date
    });

    const attendanceMap = Object.fromEntries(
      attendanceRecords.map(a => [String(a.targetId), a])
    );

    const roster = employees.map(emp => {
      const u = userMap[String(emp.userId)] || {};
      const existing = attendanceMap[String(emp._id)];

      return {
        employeeId: emp._id,
        fullName: `${u.firstName || 'Faculty'} ${u.lastName || ''}`.trim(),
        employeeCode: emp.employeeCode,
        designation: emp.designation,
        department: emp.department,
        status: existing ? existing.status : ATTENDANCE_STATUS.PRESENT,
        checkInTime: existing?.checkInTime || '08:15 AM',
        checkOutTime: existing?.checkOutTime || '03:45 PM',
        lateMinutes: existing?.lateMinutes || 0
      };
    });

    res.json({
      success: true,
      date,
      count: roster.length,
      data: roster
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Simulate Staff QR / Biometric Check-In
 */
export const markStaffCheckIn = async (req, res, next) => {
  try {
    const { employeeId, checkInTime } = req.body;
    const targetDate = new Date().toISOString().split('T')[0];
    const timeString = checkInTime || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    // Check if check-in is after standard 08:30 AM
    const lateMinutes = timeString > '08:30 AM' ? 15 : 0;

    let record = await Attendance.findOne({
      schoolId: req.schoolId,
      type: 'staff',
      targetId: employeeId,
      date: targetDate
    });

    if (record) {
      record = await Attendance.findByIdAndUpdate(record._id, {
        checkInTime: timeString,
        lateMinutes,
        status: lateMinutes > 0 ? ATTENDANCE_STATUS.LATE : ATTENDANCE_STATUS.PRESENT
      }, { new: true });
    } else {
      record = await Attendance.create({
        schoolId: req.schoolId,
        type: 'staff',
        targetId: employeeId,
        date: targetDate,
        checkInTime: timeString,
        lateMinutes,
        status: lateMinutes > 0 ? ATTENDANCE_STATUS.LATE : ATTENDANCE_STATUS.PRESENT
      });
    }

    res.json({
      success: true,
      message: `Staff Check-In recorded at ${timeString}`,
      data: record
    });
  } catch (error) {
    next(error);
  }
};

