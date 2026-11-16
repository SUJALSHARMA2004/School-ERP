import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingSkeleton from '../../components/feedback/LoadingSkeleton';
import {
  Users,
  QrCode,
  Clock,
  CheckCircle2,
  AlertCircle,
  Calendar,
  Search,
  Check
} from 'lucide-react';

export const StaffAttendance = () => {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showQrModal, setShowQrModal] = useState(false);
  const [selectedEmpId, setSelectedEmpId] = useState('');
  const [checkInTime, setCheckInTime] = useState('08:15 AM');

  const fetchStaffAttendance = async () => {
    try {
      setLoading(true);
      const res = await api.get('/attendance/staff', { params: { date } });
      if (res.data.success) {
        setStaff(res.data.data);
        if (res.data.data.length > 0 && !selectedEmpId) {
          setSelectedEmpId(res.data.data[0].employeeId);
        }
      }
    } catch (err) {
      console.error('Error fetching staff attendance:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaffAttendance();
  }, [date]);

  const handleSimulateCheckIn = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/attendance/staff/check-in', {
        employeeId: selectedEmpId,
        checkInTime
      });
      if (res.data.success) {
        setShowQrModal(false);
        alert(res.data.message);
        fetchStaffAttendance();
      }
    } catch (err) {
      alert(`Check-in error: ${err.message}`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <div>
          <div className="flex items-center space-x-2">
            <Badge variant="primary" size="xs">Faculty & Staff Biometrics</Badge>
            <span className="text-2xs text-slate-400">Gate Entry Sensor Sync</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1 tracking-tight">
            Staff Daily Attendance & Biometric Check-In
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time educator check-in/out registers, late arrival deductions, and duty leaves
          </p>
        </div>

        <div className="flex items-center space-x-2.5">
          <Button
            size="sm"
            variant="primary"
            icon={QrCode}
            onClick={() => setShowQrModal(true)}
            className="text-xs"
          >
            Simulate QR / Biometric Check-In
          </Button>
        </div>
      </div>

      {/* Date Filter & Metrics */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <label className="text-2xs font-semibold text-slate-400 uppercase tracking-wider">
            Register Date:
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500 font-mono"
          />
        </div>

        <div className="flex items-center space-x-2">
          <Badge variant="success" size="sm">
            96.5% Staff Present
          </Badge>
        </div>
      </div>

      {/* Staff Table */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600 dark:text-slate-400">
            <thead className="bg-slate-50 dark:bg-slate-850/80 text-2xs uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 font-semibold">
              <tr>
                <th className="py-3.5 px-4">Faculty Member</th>
                <th className="py-3.5 px-4">Code</th>
                <th className="py-3.5 px-4">Designation</th>
                <th className="py-3.5 px-4">Department</th>
                <th className="py-3.5 px-4">Gate Check-In</th>
                <th className="py-3.5 px-4">Gate Check-Out</th>
                <th className="py-3.5 px-4">Late Arrival</th>
                <th className="py-3.5 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan="8" className="p-8 text-center">
                    <LoadingSkeleton lines={4} />
                  </td>
                </tr>
              ) : staff.length === 0 ? (
                <tr>
                  <td colSpan="8" className="p-8 text-center text-slate-400">
                    No staff records found.
                  </td>
                </tr>
              ) : (
                staff.map((s) => (
                  <tr key={s.employeeId} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/30 transition-colors">
                    <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">
                      {s.fullName}
                    </td>
                    <td className="py-3 px-4 font-mono font-medium text-slate-800 dark:text-slate-200">
                      {s.employeeCode}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-900 dark:text-white">
                      {s.designation}
                    </td>
                    <td className="py-3 px-4">
                      {s.department}
                    </td>
                    <td className="py-3 px-4 font-mono font-medium text-emerald-600 dark:text-emerald-400">
                      {s.checkInTime}
                    </td>
                    <td className="py-3 px-4 font-mono font-medium text-slate-500">
                      {s.checkOutTime}
                    </td>
                    <td className="py-3 px-4 font-mono text-2xs">
                      {s.lateMinutes > 0 ? (
                        <span className="text-amber-600 font-bold">+{s.lateMinutes} min</span>
                      ) : (
                        <span className="text-slate-400">On Time</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <Badge variant={s.status === 'Present' ? 'success' : s.status === 'Late' ? 'warning' : 'neutral'} size="xs">
                        {s.status}
                      </Badge>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Simulate Biometric / QR Check-In */}
      <Modal
        isOpen={showQrModal}
        onClose={() => setShowQrModal(false)}
        title="Simulate Biometric / QR Sensor Scan"
      >
        <form onSubmit={handleSimulateCheckIn} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-2xs mb-1">
              Select Faculty Member
            </label>
            <select
              value={selectedEmpId}
              onChange={(e) => setSelectedEmpId(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
            >
              {staff.map((s) => (
                <option key={s.employeeId} value={s.employeeId}>
                  {s.fullName} ({s.employeeCode})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-2xs mb-1">
              Recorded Arrival Time
            </label>
            <input
              type="text"
              value={checkInTime}
              onChange={(e) => setCheckInTime(e.target.value)}
              placeholder="08:15 AM"
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500 font-mono"
            />
          </div>

          <div className="flex justify-end space-x-2 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button variant="secondary" size="sm" onClick={() => setShowQrModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit">
              Simulate Gate Scan
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default StaffAttendance;

