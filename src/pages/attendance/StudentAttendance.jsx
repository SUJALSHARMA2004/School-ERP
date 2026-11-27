import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LoadingSkeleton from '../../components/feedback/LoadingSkeleton';
import {
  CalendarCheck,
  Calendar,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  Save,
  Users,
  Search,
  Check,
  ShieldAlert
} from 'lucide-react';

export const StudentAttendance = () => {
  const [selectedClass, setSelectedClass] = useState('Class 10');
  const [selectedSection, setSelectedSection] = useState('A');
  const [attendanceDate, setAttendanceDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [roster, setRoster] = useState([]);
  const [metrics, setMetrics] = useState({
    totalStudents: 0,
    presentCount: 0,
    absentCount: 0,
    lateCount: 0,
    attendancePercentage: 100
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [lowAttendanceList, setLowAttendanceList] = useState([]);
  const [showLowAttendanceModal, setShowLowAttendanceModal] = useState(false);

  const fetchRoster = async () => {
    try {
      setLoading(true);
      const res = await api.get('/attendance/students/roster', {
        params: { date: attendanceDate }
      });
      if (res.data.success) {
        setRoster(res.data.data);
        if (res.data.metrics) {
          setMetrics(res.data.metrics);
        }
      }
    } catch (err) {
      console.error('Error fetching student roster:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchLowAttendance = async () => {
    try {
      const res = await api.get('/attendance/students/low-attendance-alerts');
      if (res.data.success) {
        setLowAttendanceList(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching low attendance alerts:', err);
    }
  };

  useEffect(() => {
    fetchRoster();
    fetchLowAttendance();
  }, [attendanceDate, selectedClass, selectedSection]);

  const handleStatusChange = (studentId, newStatus) => {
    const updated = roster.map((s) => {
      if (s.studentId === studentId) {
        return { ...s, status: newStatus };
      }
      return s;
    });
    setRoster(updated);

    // Recalculate metrics on the fly
    let p = 0;
    let a = 0;
    let l = 0;
    updated.forEach((s) => {
      if (s.status === 'Present') p++;
      else if (s.status === 'Absent') a++;
      else if (s.status === 'Late') l++;
    });
    const total = updated.length || 1;
    setMetrics({
      totalStudents: updated.length,
      presentCount: p,
      absentCount: a,
      lateCount: l,
      attendancePercentage: Math.round((p / total) * 100)
    });
  };

  const handleRemarksChange = (studentId, text) => {
    const updated = roster.map((s) => {
      if (s.studentId === studentId) {
        return { ...s, remarks: text };
      }
      return s;
    });
    setRoster(updated);
  };

  const handleMarkAllPresent = () => {
    const updated = roster.map((s) => ({ ...s, status: 'Present' }));
    setRoster(updated);
    setMetrics({
      totalStudents: updated.length,
      presentCount: updated.length,
      absentCount: 0,
      lateCount: 0,
      attendancePercentage: 100
    });
  };

  const handleSaveAttendance = async () => {
    try {
      setSaving(true);
      const res = await api.post('/attendance/students/mark', {
        date: attendanceDate,
        records: roster.map((r) => ({
          studentId: r.studentId,
          status: r.status,
          remarks: r.remarks
        }))
      });
      if (res.data.success) {
        alert(res.data.message);
        fetchRoster();
      }
    } catch (err) {
      alert(`Error saving attendance: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-white border border-slate-200/90 shadow-sm">
        <div className="flex items-center space-x-3.5">
          <img
            src="/assets/school-logo.png"
            alt="School Crest"
            className="w-12 h-12 object-contain rounded-2xl bg-white p-1 border border-slate-200 shadow-xs flex-shrink-0"
          />
          <div>
            <div className="flex items-center space-x-2">
              <Badge variant="success" size="xs">Daily Morning Register</Badge>
              <span className="text-2xs text-slate-500 font-semibold">MP Board Mandatory 75% Rule Compliant</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 mt-1 tracking-tight">
              Student Attendance Management Engine
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Career Convent High School Garhi • Daily presence tracking and automated parent alerts
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2.5">
          {lowAttendanceList.length > 0 && (
            <Button
              size="sm"
              variant="outline"
              icon={AlertTriangle}
              onClick={() => setShowLowAttendanceModal(true)}
              className="text-xs border-amber-500 text-amber-600 hover:bg-amber-50"
            >
              Low Attendance ({lowAttendanceList.length})
            </Button>
          )}

          <Button
            size="sm"
            variant="secondary"
            onClick={handleMarkAllPresent}
            className="text-xs"
          >
            Mark All Present
          </Button>

          <Button
            size="sm"
            variant="primary"
            icon={Save}
            loading={saving}
            onClick={handleSaveAttendance}
            className="text-xs"
          >
            Save Register
          </Button>
        </div>
      </div>

      {/* Date & Class Selector Toolbar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label className="block text-2xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
              Select Class
            </label>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500 font-medium"
            >
              <option value="Class 10">Class 10</option>
              <option value="Class 9">Class 9</option>
              <option value="Class 8">Class 8</option>
              <option value="Class 11">Class 11</option>
              <option value="Class 12">Class 12</option>
            </select>
          </div>

          <div>
            <label className="block text-2xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
              Section
            </label>
            <select
              value={selectedSection}
              onChange={(e) => setSelectedSection(e.target.value)}
              className="text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500 font-medium"
            >
              <option value="A">Section A</option>
              <option value="B">Section B</option>
              <option value="C">Section C</option>
            </select>
          </div>

          <div>
            <label className="block text-2xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
              Register Date
            </label>
            <input
              type="date"
              value={attendanceDate}
              onChange={(e) => setAttendanceDate(e.target.value)}
              className="text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500 font-mono"
            />
          </div>
        </div>

        {/* Live Attendance Counters */}
        <div className="flex items-center space-x-3 text-xs">
          <div className="text-right">
            <span className="text-2xs text-slate-400 uppercase tracking-wider block">Attendance Rate</span>
            <span className="text-base font-bold text-emerald-600 dark:text-emerald-400">
              {metrics.attendancePercentage}%
            </span>
          </div>
          <div className="h-8 w-px bg-slate-200 dark:bg-slate-800" />
          <div className="flex items-center space-x-2 text-2xs">
            <span className="px-2 py-1 rounded-md bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold">
              {metrics.presentCount} Present
            </span>
            <span className="px-2 py-1 rounded-md bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-300 font-bold">
              {metrics.absentCount} Absent
            </span>
            <span className="px-2 py-1 rounded-md bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 font-bold">
              {metrics.lateCount} Late
            </span>
          </div>
        </div>
      </div>

      {/* Attendance Register Table */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600 dark:text-slate-400">
            <thead className="bg-slate-50 dark:bg-slate-850/80 text-2xs uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 font-semibold">
              <tr>
                <th className="py-3.5 px-4">Roll No</th>
                <th className="py-3.5 px-4">Student Name</th>
                <th className="py-3.5 px-4">Admission No</th>
                <th className="py-3.5 px-4">Attendance Status</th>
                <th className="py-3.5 px-4">Teacher Remark / Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan="5" className="p-8 text-center">
                    <LoadingSkeleton lines={4} />
                  </td>
                </tr>
              ) : roster.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-slate-400">
                    No students found in {selectedClass} - Section {selectedSection}.
                  </td>
                </tr>
              ) : (
                roster.map((s) => (
                  <tr key={s.studentId} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/30 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-slate-900 dark:text-white">
                      #{s.rollNumber}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">
                      {s.firstName} {s.lastName}
                    </td>
                    <td className="py-3 px-4 font-mono text-2xs text-slate-400">
                      {s.admissionNumber}
                    </td>
                    <td className="py-3 px-4">
                      {/* Segmented Status Toggle Buttons */}
                      <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-0.5 border border-slate-200 dark:border-slate-700">
                        {['Present', 'Absent', 'Late', 'Half-Day', 'Approved Leave'].map((st) => {
                          const isSelected = s.status === st;
                          let activeClass = '';
                          if (isSelected) {
                            if (st === 'Present') activeClass = 'bg-emerald-600 text-white shadow-sm';
                            else if (st === 'Absent') activeClass = 'bg-rose-600 text-white shadow-sm';
                            else if (st === 'Late') activeClass = 'bg-amber-500 text-white shadow-sm';
                            else if (st === 'Half-Day') activeClass = 'bg-sky-600 text-white shadow-sm';
                            else activeClass = 'bg-purple-600 text-white shadow-sm';
                          } else {
                            activeClass = 'text-slate-600 dark:text-slate-400 hover:text-slate-900';
                          }

                          return (
                            <button
                              key={st}
                              type="button"
                              onClick={() => handleStatusChange(s.studentId, st)}
                              className={`px-2.5 py-1 text-2xs font-semibold rounded-lg transition-all ${activeClass}`}
                            >
                              {st}
                            </button>
                          );
                        })}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <input
                        type="text"
                        value={s.remarks || ''}
                        onChange={(e) => handleRemarksChange(s.studentId, e.target.value)}
                        placeholder="Optional teacher remark..."
                        className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1 text-2xs text-slate-800 dark:text-slate-200 focus:outline-none focus:border-brand-500"
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default StudentAttendance;

