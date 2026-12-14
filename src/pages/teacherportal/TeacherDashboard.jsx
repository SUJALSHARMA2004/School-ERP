import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingSkeleton from '../../components/feedback/LoadingSkeleton';
import {
  Users,
  BookOpen,
  Calendar,
  Clock,
  Plus,
  Award,
  CheckCircle2,
  FileText,
  AlertCircle
} from 'lucide-react';

export const TeacherDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showHwModal, setShowHwModal] = useState(false);

  // Homework form
  const [hwForm, setHwForm] = useState({
    className: 'Class 10',
    sectionName: 'A',
    subjectName: 'Mathematics Standard',
    title: '',
    description: '',
    dueDate: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
    maxMarks: 20
  });

  const fetchTeacherDashboard = async () => {
    try {
      setLoading(true);
      const res = await api.get('/portal/teacher/dashboard');
      if (res.data.success) {
        setData(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching teacher dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeacherDashboard();
  }, []);

  const handleCreateHomework = async (e) => {
    e.preventDefault();
    if (!hwForm.title || !hwForm.description) {
      alert('Please fill out all required fields.');
      return;
    }

    try {
      const res = await api.post('/portal/teacher/create-homework', hwForm);
      if (res.data.success) {
        setShowHwModal(false);
        setHwForm({
          className: 'Class 10',
          sectionName: 'A',
          subjectName: 'Mathematics Standard',
          title: '',
          description: '',
          dueDate: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
          maxMarks: 20
        });
        alert('Homework published to student LMS successfully.');
        fetchTeacherDashboard();
      }
    } catch (err) {
      alert(`Error publishing homework: ${err.message}`);
    }
  };

  if (loading) {
    return <LoadingSkeleton lines={8} />;
  }

  const {
    teacher = {},
    assignedClasses = [],
    todayPeriods = [],
    homeworkList = [],
    leaveBalance = {}
  } = data || {};

  return (
    <div className="space-y-6">
      {/* Top Banner: Teacher Greeting */}
      <div className="p-6 rounded-3xl bg-white/95 border border-slate-200/90 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3.5">
          <img
            src="/assets/school-logo.png"
            alt="Career Convent Logo"
            className="w-12 h-12 object-contain rounded-2xl bg-white p-1 border border-slate-200 shadow-xs flex-shrink-0"
          />
          <div>
            <div className="flex items-center space-x-2">
              <Badge variant="primary" size="xs">Faculty Command Console</Badge>
              <span className="text-2xs text-slate-500 font-mono font-semibold">EMP #{teacher.employeeCode || 'EMP-T-042'}</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 mt-1 tracking-tight">
              Welcome, {teacher.fullName || 'Senior Faculty'}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5 font-medium">
              {teacher.designation || 'Senior PGT Mathematics'} • Class Teacher for Class 10-A • Career Convent High School Garhi
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2.5">
          <Button
            size="sm"
            variant="primary"
            icon={Plus}
            onClick={() => setShowHwModal(true)}
            className="text-xs shadow-sm"
          >
            Assign Homework
          </Button>
        </div>
      </div>

      {/* Quick KPI Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
          <p className="text-2xs font-semibold text-slate-400 uppercase tracking-wider">Assigned Classes</p>
          <h4 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">{assignedClasses.length} Divisions</h4>
          <p className="text-2xs text-brand-600 dark:text-brand-400 font-medium mt-0.5">114 Students Total</p>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
          <p className="text-2xs font-semibold text-slate-400 uppercase tracking-wider">Today's Lectures</p>
          <h4 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">{todayPeriods.length} Periods</h4>
          <p className="text-2xs text-emerald-600 dark:text-emerald-400 font-medium mt-0.5">Rooms 301, 302, 204</p>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
          <p className="text-2xs font-semibold text-slate-400 uppercase tracking-wider">Leave Balance</p>
          <h4 className="text-xl font-bold text-indigo-600 dark:text-indigo-400 mt-0.5">
            {(leaveBalance.casualAvailable || 8) + (leaveBalance.medicalAvailable || 10)} Days
          </h4>
          <p className="text-2xs text-slate-400 mt-0.5">Casual: 8 • Medical: 10</p>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
          <p className="text-2xs font-semibold text-slate-400 uppercase tracking-wider">Active Homework</p>
          <h4 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">{homeworkList.length} Sets</h4>
          <p className="text-2xs text-emerald-600 dark:text-emerald-400 font-medium mt-0.5">Class 10-A & 10-B</p>
        </div>
      </div>

      {/* Main Grid: Schedule & Assigned Classes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's Teaching Periods */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Today's Teaching Schedule
              </h3>
              <p className="text-xs text-slate-400">Class periods, assigned subjects, and room locations</p>
            </div>
            <Clock className="w-4 h-4 text-brand-500" />
          </div>

          <div className="space-y-3">
            {todayPeriods.map((period, i) => (
              <div
                key={i}
                className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-850/60 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between"
              >
                <div className="flex items-center space-x-3">
                  <span className="w-8 h-8 rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center font-bold text-xs font-mono">
                    P{period.period}
                  </span>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                      {period.class} • {period.subject}
                    </h4>
                    <p className="text-2xs text-slate-400">{period.room}</p>
                  </div>
                </div>

                <span className="text-2xs font-mono font-medium text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800 px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700">
                  {period.time}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Assigned Classes Roster */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                My Assigned Classes & Student Strength
              </h3>
              <p className="text-xs text-slate-400">Active class divisions under your subject teaching</p>
            </div>
            <Users className="w-4 h-4 text-brand-500" />
          </div>

          <div className="space-y-3">
            {assignedClasses.map((ac) => (
              <div
                key={ac.classId}
                className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-850/60 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between"
              >
                <div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                    {ac.className} - Section {ac.sectionName}
                  </h4>
                  <p className="text-2xs text-brand-600 dark:text-brand-400 font-semibold mt-0.5">
                    {ac.subjectName}
                  </p>
                </div>

                <div className="text-right">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">
                    {ac.studentCount} Students
                  </span>
                  <span className="text-2xs text-emerald-600 dark:text-emerald-400 block mt-0.5">
                    Register Active
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modal: Create Homework */}
      <Modal
        isOpen={showHwModal}
        onClose={() => setShowHwModal(false)}
        title="Publish Class Homework & Assignment"
      >
        <form onSubmit={handleCreateHomework} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-2xs mb-1">
                Target Class & Section
              </label>
              <select
                value={`${hwForm.className}-${hwForm.sectionName}`}
                onChange={(e) => {
                  const [c, s] = e.target.value.split('-');
                  setHwForm({ ...hwForm, className: c, sectionName: s });
                }}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              >
                <option value="Class 10-A">Class 10 - Section A</option>
                <option value="Class 10-B">Class 10 - Section B</option>
                <option value="Class 9-A">Class 9 - Section A</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-2xs mb-1">
                Submission Due Date
              </label>
              <input
                type="date"
                required
                value={hwForm.dueDate}
                onChange={(e) => setHwForm({ ...hwForm, dueDate: e.target.value })}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-2xs mb-1">
              Homework Topic / Title *
            </label>
            <input
              type="text"
              required
              value={hwForm.title}
              onChange={(e) => setHwForm({ ...hwForm, title: e.target.value })}
              placeholder="e.g. NCERT Chapter 5 Arithmetic Progressions Ex 5.1 & 5.2"
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-2xs mb-1">
              Instructions & Problem Set Details *
            </label>
            <textarea
              required
              rows={3}
              value={hwForm.description}
              onChange={(e) => setHwForm({ ...hwForm, description: e.target.value })}
              placeholder="e.g. Solve questions 1 through 15. Show complete derivation steps."
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
            />
          </div>

          <div className="flex justify-end space-x-2 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button variant="secondary" size="sm" onClick={() => setShowHwModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit">
              Publish to Student LMS
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default TeacherDashboard;

