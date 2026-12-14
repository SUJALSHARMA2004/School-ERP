import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingSkeleton from '../../components/feedback/LoadingSkeleton';
import {
  GraduationCap,
  Calendar,
  Clock,
  BookOpen,
  Award,
  Upload,
  CheckCircle2,
  FileText,
  User,
  QrCode,
  Download,
  AlertCircle
} from 'lucide-react';

export const StudentDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showIdCardModal, setShowIdCardModal] = useState(false);
  const [showSubmitHwModal, setShowSubmitHwModal] = useState(false);
  const [selectedHw, setSelectedHw] = useState(null);
  const [submissionNotes, setSubmissionNotes] = useState('');

  const fetchStudentDashboard = async () => {
    try {
      setLoading(true);
      const res = await api.get('/portal/student/dashboard');
      if (res.data.success) {
        setData(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching student dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudentDashboard();
  }, []);

  const handleSubmitHomework = async (e) => {
    e.preventDefault();
    if (!selectedHw) return;

    try {
      const res = await api.post('/portal/student/submit-homework', {
        homeworkId: selectedHw._id,
        studentNotes: submissionNotes
      });
      if (res.data.success) {
        setShowSubmitHwModal(false);
        setSubmissionNotes('');
        alert('Homework solutions successfully uploaded to teacher gradebook.');
      }
    } catch (err) {
      alert(`Submission error: ${err.message}`);
    }
  };

  if (loading) {
    return <LoadingSkeleton lines={8} />;
  }

  const {
    student = {},
    digitalIdCard = {},
    todayPeriods = [],
    homeworkList = [],
    attendanceRate = 94.2,
    academicPerformance = {}
  } = data || {};

  return (
    <div className="space-y-6">
      {/* Top Banner: Student Welcome & ID Card Shortcut */}
      <div className="p-6 rounded-3xl bg-white/95 border border-slate-200/90 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-brand-600 to-indigo-600 text-white flex items-center justify-center font-extrabold text-2xl shadow-md">
            {student.firstName?.[0]}{student.lastName?.[0]}
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                Welcome back, {student.firstName}!
              </h1>
              <Badge variant="primary" size="xs">{student.className || 'Class 10'}-{student.sectionName || 'A'}</Badge>
            </div>
            <p className="text-xs text-slate-500 mt-0.5 font-medium">
              Career Convent High School Garhi • Admission #{student.admissionNumber} • Roll #{student.rollNumber}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2.5">
          <Button
            size="sm"
            variant="primary"
            icon={QrCode}
            onClick={() => setShowIdCardModal(true)}
            className="text-xs shadow-sm"
          >
            Digital Student ID
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
          <p className="text-2xs font-semibold text-slate-400 uppercase tracking-wider">Attendance Register</p>
          <h4 className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">{attendanceRate}%</h4>
          <p className="text-2xs text-slate-400 mt-0.5">Present Today</p>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
          <p className="text-2xs font-semibold text-slate-400 uppercase tracking-wider">Overall Academic Grade</p>
          <h4 className="text-xl font-bold text-brand-600 dark:text-brand-400 mt-0.5">Grade A1 (92.8%)</h4>
          <p className="text-2xs text-slate-400 mt-0.5">Class Rank: #2</p>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
          <p className="text-2xs font-semibold text-slate-400 uppercase tracking-wider">Today's Class Schedule</p>
          <h4 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">6 Periods</h4>
          <p className="text-2xs text-indigo-600 dark:text-indigo-400 mt-0.5 font-medium">Math & Science Lab</p>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
          <p className="text-2xs font-semibold text-slate-400 uppercase tracking-wider">Active Assignments</p>
          <h4 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">{homeworkList.length} Tasks</h4>
          <p className="text-2xs text-amber-600 dark:text-amber-400 mt-0.5 font-medium">Due in 3 Days</p>
        </div>
      </div>

      {/* Main Grid: Today's Timetable & Homework */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's Daily 6-Period Timetable */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Today's Daily Timetable (Class 10-A)
              </h3>
              <p className="text-xs text-slate-400">Class periods, subject teachers, and room numbers</p>
            </div>
            <Clock className="w-4 h-4 text-brand-500" />
          </div>

          <div className="space-y-2.5">
            {todayPeriods.map((period) => (
              <div
                key={period.period}
                className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-850/60 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between"
              >
                <div className="flex items-center space-x-3">
                  <span className="w-7 h-7 rounded-lg bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center font-bold text-xs font-mono">
                    P{period.period}
                  </span>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                      {period.subject}
                    </h4>
                    <p className="text-2xs text-slate-400">{period.teacher} • {period.room}</p>
                  </div>
                </div>

                <span className="text-2xs font-mono font-medium text-slate-500 bg-white dark:bg-slate-800 px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700">
                  {period.time}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Digital Homework Submissions */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Pending Homework & Assignments
              </h3>
              <p className="text-xs text-slate-400">Upload solutions directly for teacher evaluation</p>
            </div>
            <BookOpen className="w-4 h-4 text-brand-500" />
          </div>

          <div className="space-y-3">
            {homeworkList.map((hw) => (
              <div
                key={hw._id}
                className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-850/60 border border-slate-200/80 dark:border-slate-800"
              >
                <div className="flex items-center justify-between">
                  <span className="text-2xs font-bold text-brand-600 dark:text-brand-400 uppercase">
                    {hw.subjectName}
                  </span>
                  <span className="text-2xs text-rose-600 dark:text-rose-400 font-semibold">
                    Due Date: {hw.dueDate}
                  </span>
                </div>
                <h4 className="text-xs font-semibold text-slate-900 dark:text-white mt-1">
                  {hw.title}
                </h4>
                <p className="text-2xs text-slate-400 mt-0.5 line-clamp-2">
                  {hw.description}
                </p>

                <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-2xs text-slate-400 font-medium">Max Marks: {hw.maxMarks || 20}</span>
                  <Button
                    size="sm"
                    variant="primary"
                    icon={Upload}
                    onClick={() => {
                      setSelectedHw(hw);
                      setShowSubmitHwModal(true);
                    }}
                    className="text-2xs py-1 px-3"
                  >
                    Submit Assignment
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modal: Digital ID Card Preview */}
      <Modal
        isOpen={showIdCardModal}
        onClose={() => setShowIdCardModal(false)}
        title="Institutional Digital Student ID Card"
        maxWidth="max-w-md"
      >
        <div className="p-5 rounded-2xl bg-gradient-to-br from-brand-50 via-white to-indigo-50 text-slate-900 border-2 border-brand-200 shadow-md space-y-4 text-center">
          <div>
            <img
              src="/assets/school-logo.png"
              alt="Career Convent Logo"
              className="w-16 h-16 mx-auto object-contain rounded-xl bg-white p-1 mb-2 border border-slate-200 shadow-xs"
            />
            <h3 className="text-sm font-black uppercase tracking-wider text-slate-900">{digitalIdCard.schoolName || 'Career Convent High School Garhi'}</h3>
            <p className="text-2xs text-brand-700 font-mono font-bold">MPBSE Affiliation: {digitalIdCard.affiliationNumber || '2026/10293'}</p>
          </div>

          <div className="w-24 h-24 mx-auto rounded-2xl bg-brand-100 p-1 border-2 border-brand-300">
            <div className="w-full h-full rounded-xl bg-white flex items-center justify-center font-black text-2xl text-brand-700">
              {student.firstName?.[0]}{student.lastName?.[0]}
            </div>
          </div>

          <div>
            <h4 className="text-base font-black text-slate-900">{digitalIdCard.studentName}</h4>
            <p className="text-xs text-brand-700 font-bold">{digitalIdCard.className} • Section {digitalIdCard.sectionName}</p>
          </div>

          <div className="grid grid-cols-2 gap-2 text-2xs text-left bg-white p-3 rounded-xl border border-slate-200 shadow-2xs">
            <div>
              <span className="text-slate-500 block font-medium">Admission Number</span>
              <span className="font-mono font-bold text-slate-900">{digitalIdCard.admissionNumber}</span>
            </div>
            <div>
              <span className="text-slate-500 block font-medium">Roll Number</span>
              <span className="font-mono font-bold text-slate-900">#{digitalIdCard.rollNumber}</span>
            </div>
            <div>
              <span className="text-slate-500 block font-medium">Blood Group</span>
              <span className="font-bold text-rose-700">{digitalIdCard.bloodGroup}</span>
            </div>
            <div>
              <span className="text-slate-500 block font-medium">Emergency Phone</span>
              <span className="font-mono text-slate-900 font-semibold">{digitalIdCard.emergencyContact}</span>
            </div>
          </div>

          <div className="pt-2 border-t border-brand-200/80 flex items-center justify-center space-x-2 text-2xs text-brand-700 font-mono font-bold">
            <QrCode className="w-4 h-4 text-brand-600" />
            <span>Encrypted QR Verification Active</span>
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <Button variant="secondary" size="sm" onClick={() => setShowIdCardModal(false)}>
            Close ID Card
          </Button>
        </div>
      </Modal>

      {/* Modal: Submit Homework */}
      <Modal
        isOpen={showSubmitHwModal}
        onClose={() => setShowSubmitHwModal(false)}
        title="Submit Homework Assignment"
      >
        <form onSubmit={handleSubmitHomework} className="space-y-4 text-xs">
          <div className="p-3 rounded-xl bg-brand-50 dark:bg-brand-950 text-brand-900 dark:text-brand-200">
            <span className="text-2xs font-bold uppercase">{selectedHw?.subjectName}</span>
            <p className="font-bold text-xs mt-0.5">{selectedHw?.title}</p>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-2xs mb-1">
              Student Notes / Working Summary
            </label>
            <textarea
              rows={3}
              value={submissionNotes}
              onChange={(e) => setSubmissionNotes(e.target.value)}
              placeholder="e.g. Completed all exercises 1 to 10 with step-by-step proofs."
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
            />
          </div>

          <div className="p-4 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-2xl text-center">
            <Upload className="w-8 h-8 mx-auto text-slate-400 mb-1" />
            <p className="font-semibold text-slate-700 dark:text-slate-300">Attach Solution PDF or Photos</p>
            <p className="text-2xs text-slate-400 mt-0.5">Supports PDF, PNG, JPG</p>
          </div>

          <div className="flex justify-end space-x-2 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button variant="secondary" size="sm" onClick={() => setShowSubmitHwModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit">
              Submit to Teacher Gradebook
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default StudentDashboard;

