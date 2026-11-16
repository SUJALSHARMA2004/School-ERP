import TimetableSlot from '../models/TimetableSlot.js';
import Homework from '../models/Homework.js';
import HomeworkSubmission from '../models/HomeworkSubmission.js';
import Notice from '../models/Notice.js';
import Employee from '../models/Employee.js';
import Student from '../models/Student.js';

/**
 * Get Timetable Schedule with Class / Teacher Filters
 */
export const getTimetableSlots = async (req, res, next) => {
  try {
    const { className = 'Class 10', sectionName = 'A', teacherName, dayOfWeek } = req.query;
    const query = { schoolId: req.schoolId };

    if (className && className !== 'all') {
      query.className = className;
    }
    if (sectionName && sectionName !== 'all') {
      query.sectionName = sectionName;
    }
    if (teacherName && teacherName !== 'all') {
      query.teacherName = teacherName;
    }
    if (dayOfWeek && dayOfWeek !== 'all') {
      query.dayOfWeek = dayOfWeek;
    }

    let slots = await TimetableSlot.find(query);

    // If no slots exist yet for the class, create default 6-period schedule
    if (slots.length === 0 && !teacherName) {
      const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      const defaultPeriods = [
        { period: 1, start: '08:30', end: '09:15', subject: 'Mathematics', teacher: 'Rajesh Kulkarni', room: 'Room 204' },
        { period: 2, start: '09:15', end: '10:00', subject: 'Science (Physics/Chem)', teacher: 'Sunita Rao', room: 'Physics Lab' },
        { period: 3, start: '10:15', end: '11:00', subject: 'English Language', teacher: 'Meenakshi Iyer', room: 'Room 204' },
        { period: 4, start: '11:00', end: '11:45', subject: 'Social Studies', teacher: 'Amitabh Sen', room: 'Room 204' },
        { period: 5, start: '12:15', end: '01:00', subject: 'Computer Applications', teacher: 'Pooja Bhatt', room: 'IT Lab 1' },
        { period: 6, start: '01:00', end: '01:45', subject: 'Physical Education / Arts', teacher: 'Vikram Negi', room: 'Sports Ground' }
      ];

      for (const day of days) {
        for (const p of defaultPeriods) {
          await TimetableSlot.create({
            schoolId: req.schoolId,
            branchId: req.branchId,
            academicYear: '2026-2027',
            className,
            sectionName,
            dayOfWeek: day,
            periodNumber: p.period,
            startTime: p.start,
            endTime: p.end,
            subjectName: p.subject,
            teacherName: p.teacher,
            teacherCode: 'EMP-T-042',
            roomNumber: p.room,
            status: 'active'
          });
        }
      }

      slots = await TimetableSlot.find(query);
    }

    res.json({
      success: true,
      count: slots.length,
      className,
      sectionName,
      data: slots
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Save / Update Timetable Slot with Clash Detection Engine
 */
export const saveTimetableSlot = async (req, res, next) => {
  try {
    const {
      slotId,
      className,
      sectionName = 'A',
      dayOfWeek,
      periodNumber,
      startTime,
      endTime,
      subjectName,
      teacherName,
      roomNumber
    } = req.body;

    const schoolId = req.schoolId;

    // 1. Clash Check: Teacher clash (same teacher teaching another class at same day & period)
    const teacherClash = await TimetableSlot.findOne({
      schoolId,
      dayOfWeek,
      periodNumber: Number(periodNumber),
      teacherName,
      ...(slotId && { _id: { $ne: slotId } })
    });

    if (teacherClash && (teacherClash.className !== className || teacherClash.sectionName !== sectionName)) {
      return res.status(409).json({
        success: false,
        message: `Teacher Clash Detected! ${teacherName} is already assigned to ${teacherClash.className} (${teacherClash.sectionName}) during Period ${periodNumber} on ${dayOfWeek}.`
      });
    }

    // 2. Clash Check: Room clash (another class using the same room at the same time)
    const roomClash = await TimetableSlot.findOne({
      schoolId,
      dayOfWeek,
      periodNumber: Number(periodNumber),
      roomNumber,
      ...(slotId && { _id: { $ne: slotId } })
    });

    if (roomClash && (roomClash.className !== className || roomClash.sectionName !== sectionName)) {
      return res.status(409).json({
        success: false,
        message: `Room Clash Detected! ${roomNumber} is already occupied by ${roomClash.className} (${roomClash.sectionName}) during Period ${periodNumber} on ${dayOfWeek}.`
      });
    }

    let slot;
    if (slotId) {
      slot = await TimetableSlot.findByIdAndUpdate(
        slotId,
        {
          className,
          sectionName,
          dayOfWeek,
          periodNumber: Number(periodNumber),
          startTime,
          endTime,
          subjectName,
          teacherName,
          roomNumber
        },
        { new: true }
      );
    } else {
      slot = await TimetableSlot.create({
        schoolId,
        branchId: req.branchId,
        academicYear: '2026-2027',
        className,
        sectionName,
        dayOfWeek,
        periodNumber: Number(periodNumber),
        startTime,
        endTime,
        subjectName,
        teacherName,
        roomNumber,
        status: 'active'
      });
    }

    res.json({
      success: true,
      message: `Schedule slot saved with 0 clashes: ${subjectName} (${className} - ${dayOfWeek} Period ${periodNumber}).`,
      data: slot
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Assign Substitute Teacher for a Timetable Slot
 */
export const assignSubstitute = async (req, res, next) => {
  try {
    const { slotId, substituteTeacherName, remarks } = req.body;

    const slot = await TimetableSlot.findById(slotId);
    if (!slot) {
      return res.status(404).json({ success: false, message: 'Timetable slot not found.' });
    }

    const updated = await TimetableSlot.findByIdAndUpdate(
      slotId,
      {
        substituteTeacherName,
        remarks: remarks || `Substitute allocated in place of ${slot.teacherName}`
      },
      { new: true }
    );

    res.json({
      success: true,
      message: `Substitute faculty ${substituteTeacherName} allocated for Period ${slot.periodNumber} (${slot.subjectName}).`,
      data: updated
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get Digital Homework List
 */
export const getHomeworkList = async (req, res, next) => {
  try {
    const { className, subjectName, search } = req.query;
    const query = { schoolId: req.schoolId };

    if (className && className !== 'all') {
      query.className = className;
    }
    if (subjectName && subjectName !== 'all') {
      query.subjectName = subjectName;
    }

    let homework = await Homework.find(query);

    if (search) {
      const q = search.toLowerCase();
      homework = homework.filter(h =>
        h.title?.toLowerCase().includes(q) ||
        h.subjectName?.toLowerCase().includes(q) ||
        h.className?.toLowerCase().includes(q)
      );
    }

    // Attach submission counts
    const submissions = await HomeworkSubmission.find({ schoolId: req.schoolId });
    const subCountMap = {};
    submissions.forEach(s => {
      const k = String(s.homeworkId);
      subCountMap[k] = (subCountMap[k] || 0) + 1;
    });

    const enriched = homework.map(h => ({
      ...h.toObject(),
      submissionCount: subCountMap[String(h._id)] || 0
    }));

    res.json({
      success: true,
      count: enriched.length,
      data: enriched
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create New Digital Homework Assignment
 */
export const createHomework = async (req, res, next) => {
  try {
    const {
      className = 'Class 10',
      sectionName = 'A',
      subjectName,
      title,
      description,
      dueDate,
      maxMarks = 20,
      attachmentUrls = []
    } = req.body;

    const teacherName = `${req.user.firstName} ${req.user.lastName}`;

    const homework = await Homework.create({
      schoolId: req.schoolId,
      branchId: req.branchId,
      className,
      sectionName,
      subjectName: subjectName || 'Mathematics Standard',
      teacherId: req.user._id,
      teacherName,
      title,
      description,
      assignedDate: new Date().toISOString().split('T')[0],
      dueDate: dueDate || new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
      attachmentUrls,
      maxMarks: Number(maxMarks),
      status: 'active'
    });

    res.status(201).json({
      success: true,
      message: `Homework '${title}' assigned to ${className} (${subjectName}).`,
      data: homework
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get Submissions for a Homework Assignment
 */
export const getHomeworkSubmissions = async (req, res, next) => {
  try {
    const { homeworkId } = req.params;

    let submissions = await HomeworkSubmission.find({ homeworkId });

    // If no submissions exist yet, seed a realistic sample student submission
    if (submissions.length === 0) {
      const sampleStudent = await Student.findOne({ schoolId: req.schoolId });
      if (sampleStudent) {
        const sub = await HomeworkSubmission.create({
          schoolId: req.schoolId,
          branchId: req.branchId,
          homeworkId,
          studentId: sampleStudent._id,
          studentName: `${sampleStudent.firstName} ${sampleStudent.lastName}`,
          admissionNumber: sampleStudent.admissionNumber,
          submissionDate: new Date().toISOString(),
          submissionText: 'Completed questions 1 to 10 with verified quadratic root derivations.',
          fileUrls: ['/uploads/homework_solutions/math_ex4_aarav.pdf'],
          evaluationStatus: 'Submitted'
        });
        submissions = [sub];
      }
    }

    res.json({
      success: true,
      count: submissions.length,
      data: submissions
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Teacher Evaluation of a Homework Submission
 */
export const evaluateSubmission = async (req, res, next) => {
  try {
    const { submissionId } = req.params;
    const { marksObtained, teacherRemarks } = req.body;

    const updated = await HomeworkSubmission.findByIdAndUpdate(
      submissionId,
      {
        marksObtained: Number(marksObtained),
        teacherRemarks,
        evaluationStatus: 'Evaluated',
        evaluatedAt: new Date().toISOString()
      },
      { new: true }
    );

    res.json({
      success: true,
      message: `Submission evaluated successfully (${marksObtained} Marks).`,
      data: updated
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get School Circulars & Notices
 */
export const getNotices = async (req, res, next) => {
  try {
    const { priority, targetAudience, search } = req.query;
    const query = { schoolId: req.schoolId };

    if (priority && priority !== 'all') {
      query.priority = priority;
    }
    if (targetAudience && targetAudience !== 'all') {
      query.targetAudience = targetAudience;
    }

    let notices = await Notice.find(query);

    if (search) {
      const q = search.toLowerCase();
      notices = notices.filter(n =>
        n.title?.toLowerCase().includes(q) ||
        n.content?.toLowerCase().includes(q)
      );
    }

    res.json({
      success: true,
      count: notices.length,
      data: notices
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Publish New Institutional Notice / Circular
 */
export const publishNotice = async (req, res, next) => {
  try {
    const { title, content, targetAudience = 'All', priority = 'Normal', isEmergency = false } = req.body;

    const notice = await Notice.create({
      schoolId: req.schoolId,
      branchId: req.branchId,
      title,
      content,
      targetAudience,
      priority,
      publishDate: new Date().toISOString(),
      isEmergency: Boolean(isEmergency),
      createdBy: req.user._id
    });

    res.status(201).json({
      success: true,
      message: `Circular '${title}' broadcasted to ${targetAudience}.`,
      data: notice
    });
  } catch (error) {
    next(error);
  }
};

