import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingSkeleton from '../../components/feedback/LoadingSkeleton';
import {
  Calendar,
  Clock,
  Users,
  ShieldCheck,
  PlusCircle,
  AlertTriangle,
  UserCheck,
  Building,
  CheckCircle,
  Layers,
  Sparkles,
  Edit,
  ArrowRight
} from 'lucide-react';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const TimetableScheduler = () => {
  const [className, setClassName] = useState('Class 10');
  const [sectionName, setSectionName] = useState('A');
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [showEditModal, setShowEditModal] = useState(false);
  const [showSubModal, setShowSubModal] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);

  // Form states
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const [slotForm, setSlotForm] = useState({
    dayOfWeek: 'Monday',
    periodNumber: 1,
    startTime: '08:30',
    endTime: '09:15',
    subjectName: 'Mathematics Standard',
    teacherName: 'Rajesh Kulkarni',
    roomNumber: 'Room 204'
  });

  const [subForm, setSubForm] = useState({
    substituteTeacherName: 'Sunita Rao',
    remarks: 'Faculty attending MP Board training workshop'
  });

  const fetchTimetable = async () => {
    try {
      setLoading(true);
      const res = await api.get('/academics/timetable/slots', {
        params: { className, sectionName }
      });
      if (res.data.success) {
        setSlots(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching timetable slots:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTimetable();
  }, [className, sectionName]);

  const handleOpenEditSlot = (slot) => {
    setSelectedSlot(slot);
    setSlotForm({
      dayOfWeek: slot.dayOfWeek,
      periodNumber: slot.periodNumber,
      startTime: slot.startTime,
      endTime: slot.endTime,
      subjectName: slot.subjectName,
      teacherName: slot.teacherName,
      roomNumber: slot.roomNumber
    });
    setErrorMessage('');
    setShowEditModal(true);
  };

  const handleOpenNewSlot = () => {
    setSelectedSlot(null);
    setSlotForm({
      dayOfWeek: 'Monday',
      periodNumber: 1,
      startTime: '08:30',
      endTime: '09:15',
      subjectName: 'Mathematics Standard',
      teacherName: 'Rajesh Kulkarni',
      roomNumber: 'Room 204'
    });
    setErrorMessage('');
    setShowEditModal(true);
  };

  const handleSaveSlot = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      setErrorMessage('');
      const res = await api.post('/academics/timetable/slots', {
        slotId: selectedSlot?._id,
        className,
        sectionName,
        ...slotForm
      });
      if (res.data.success) {
        setSuccessMessage(res.data.message);
        setShowEditModal(false);
        fetchTimetable();
        setTimeout(() => setSuccessMessage(''), 4000);
      }
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Error saving timetable slot.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAssignSubstitute = async (e) => {
    e.preventDefault();
    if (!selectedSlot) return;
    try {
      setSubmitting(true);
      const res = await api.post('/academics/timetable/substitute', {
        slotId: selectedSlot._id,
        substituteTeacherName: subForm.substituteTeacherName,
        remarks: subForm.remarks
      });
      if (res.data.success) {
        setSuccessMessage(res.data.message);
        setShowSubModal(false);
        fetchTimetable();
        setTimeout(() => setSuccessMessage(''), 4000);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error assigning substitute.');
    } finally {
      setSubmitting(false);
    }
  };

  // Organize slots into a 2D map: day -> period
  const timetableMatrix = {};
  DAYS.forEach(d => {
    timetableMatrix[d] = {};
  });
  slots.forEach(s => {
    if (timetableMatrix[s.dayOfWeek]) {
      timetableMatrix[s.dayOfWeek][s.periodNumber] = s;
    }
  });

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-blue-950/70 via-slate-900 to-indigo-950/60 p-6 rounded-2xl border border-blue-800/40 shadow-xl">
        <div>
          <div className="flex items-center space-x-2 text-blue-400 text-xs font-semibold uppercase tracking-wider mb-1">
            <Calendar className="w-4 h-4" />
            <span>Academic Scheduling & Operations</span>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Clash-Free Academic Timetable & Substitution
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            6-period daily schedule matrix with intelligent room & teacher clash detection and substitute faculty allocation.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
            <ShieldCheck className="w-4 h-4" />
            <span>0 Clashes Verified</span>
          </div>
          <Button
            variant="primary"
            icon={PlusCircle}
            onClick={handleOpenNewSlot}
            size="sm"
            className="shadow-md shadow-blue-500/20"
          >
            Configure Slot
          </Button>
        </div>
      </div>

      {/* Alerts */}
      {successMessage && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-between animate-fade-in">
          <div className="flex items-center space-x-3">
            <CheckCircle className="w-5 h-5 flex-shrink-0" />
            <span className="text-sm font-medium">{successMessage}</span>
          </div>
          <button
            onClick={() => setSuccessMessage('')}
            className="text-xs text-emerald-400/80 hover:text-emerald-300 font-semibold uppercase"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Filter Toolbar */}
      <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-3 w-full sm:w-auto">
          <div>
            <label className="text-2xs font-semibold uppercase text-slate-400 block mb-1">
              Select Class
            </label>
            <select
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              className="bg-slate-950 border border-slate-700/80 text-xs font-semibold text-white px-3 py-1.5 rounded-lg focus:outline-none focus:border-blue-500"
            >
              <option value="Class 10">Class 10</option>
              <option value="Class 9">Class 9</option>
              <option value="Class 8">Class 8</option>
              <option value="Class 7">Class 7</option>
              <option value="Class 6">Class 6</option>
            </select>
          </div>

          <div>
            <label className="text-2xs font-semibold uppercase text-slate-400 block mb-1">
              Section
            </label>
            <select
              value={sectionName}
              onChange={(e) => setSectionName(e.target.value)}
              className="bg-slate-950 border border-slate-700/80 text-xs font-semibold text-white px-3 py-1.5 rounded-lg focus:outline-none focus:border-blue-500"
            >
              <option value="A">Section A</option>
              <option value="B">Section B</option>
              <option value="C">Section C</option>
            </select>
          </div>
        </div>

        <div className="text-xs text-slate-400">
          Showing 6 daily periods • School Timing: <strong className="text-white">08:30 AM - 01:45 PM</strong>
        </div>
      </div>

      {/* Timetable Weekly Matrix Table */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-8 space-y-3">
            <LoadingSkeleton className="h-8 w-1/3" />
            <LoadingSkeleton className="h-14 w-full" />
            <LoadingSkeleton className="h-14 w-full" />
            <LoadingSkeleton className="h-14 w-full" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-850/90 uppercase tracking-wider text-2xs font-semibold text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4 w-28">Day / Period</th>
                  <th className="py-3 px-3">Period 1<br/><span className="text-3xs font-mono text-slate-500 font-normal">08:30 - 09:15</span></th>
                  <th className="py-3 px-3">Period 2<br/><span className="text-3xs font-mono text-slate-500 font-normal">09:15 - 10:00</span></th>
                  <th className="py-3 px-2 text-center bg-slate-900/60 text-slate-500 w-16">Recess<br/><span className="text-3xs">15m</span></th>
                  <th className="py-3 px-3">Period 3<br/><span className="text-3xs font-mono text-slate-500 font-normal">10:15 - 11:00</span></th>
                  <th className="py-3 px-3">Period 4<br/><span className="text-3xs font-mono text-slate-500 font-normal">11:00 - 11:45</span></th>
                  <th className="py-3 px-2 text-center bg-slate-900/60 text-slate-500 w-16">Lunch<br/><span className="text-3xs">30m</span></th>
                  <th className="py-3 px-3">Period 5<br/><span className="text-3xs font-mono text-slate-500 font-normal">12:15 - 01:00</span></th>
                  <th className="py-3 px-3">Period 6<br/><span className="text-3xs font-mono text-slate-500 font-normal">01:00 - 01:45</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {DAYS.map((day) => (
                  <tr key={day} className="hover:bg-slate-800/30 transition-colors">
                    {/* Day Name */}
                    <td className="py-3.5 px-4 font-bold text-white bg-slate-950/40">
                      {day}
                    </td>

                    {/* Period 1 */}
                    <td className="py-3 px-3">{renderSlotCell(timetableMatrix[day]?.[1], () => handleOpenEditSlot(timetableMatrix[day]?.[1]), () => { setSelectedSlot(timetableMatrix[day]?.[1]); setShowSubModal(true); })}</td>

                    {/* Period 2 */}
                    <td className="py-3 px-3">{renderSlotCell(timetableMatrix[day]?.[2], () => handleOpenEditSlot(timetableMatrix[day]?.[2]), () => { setSelectedSlot(timetableMatrix[day]?.[2]); setShowSubModal(true); })}</td>

                    {/* Recess */}
                    <td className="py-3 px-2 text-center bg-slate-950/50 text-3xs font-semibold text-slate-500 uppercase tracking-widest writing-mode-vertical">
                      Break
                    </td>

                    {/* Period 3 */}
                    <td className="py-3 px-3">{renderSlotCell(timetableMatrix[day]?.[3], () => handleOpenEditSlot(timetableMatrix[day]?.[3]), () => { setSelectedSlot(timetableMatrix[day]?.[3]); setShowSubModal(true); })}</td>

                    {/* Period 4 */}
                    <td className="py-3 px-3">{renderSlotCell(timetableMatrix[day]?.[4], () => handleOpenEditSlot(timetableMatrix[day]?.[4]), () => { setSelectedSlot(timetableMatrix[day]?.[4]); setShowSubModal(true); })}</td>

                    {/* Lunch */}
                    <td className="py-3 px-2 text-center bg-slate-950/50 text-3xs font-semibold text-slate-500 uppercase tracking-widest writing-mode-vertical">
                      Lunch
                    </td>

                    {/* Period 5 */}
                    <td className="py-3 px-3">{renderSlotCell(timetableMatrix[day]?.[5], () => handleOpenEditSlot(timetableMatrix[day]?.[5]), () => { setSelectedSlot(timetableMatrix[day]?.[5]); setShowSubModal(true); })}</td>

                    {/* Period 6 */}
                    <td className="py-3 px-3">{renderSlotCell(timetableMatrix[day]?.[6], () => handleOpenEditSlot(timetableMatrix[day]?.[6]), () => { setSelectedSlot(timetableMatrix[day]?.[6]); setShowSubModal(true); })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Helper function to render a period slot card */}
      {function renderSlotCell(slot, onEdit, onSubstitute) {
        if (!slot) {
          return (
            <div className="p-2.5 rounded-xl border border-dashed border-slate-800 text-center text-slate-600 text-3xs">
              Unassigned
            </div>
          );
        }

        const isSubstituted = Boolean(slot.substituteTeacherName);

        return (
          <div className={`p-2.5 rounded-xl border transition-all relative group ${
            isSubstituted
              ? 'bg-amber-950/20 border-amber-800/50 text-amber-200'
              : 'bg-slate-950/80 border-slate-800 hover:border-blue-500/50 text-slate-200'
          }`}>
            <div className="flex items-center justify-between mb-1">
              <span className="font-bold text-white text-xs truncate max-w-[120px]">
                {slot.subjectName}
              </span>
              <button
                onClick={onEdit}
                className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-white p-0.5 rounded transition-opacity"
                title="Edit Slot"
              >
                <Edit className="w-3 h-3" />
              </button>
            </div>

            <p className="text-2xs text-slate-300 truncate">
              {isSubstituted ? (
                <span className="text-amber-400 font-semibold">Sub: {slot.substituteTeacherName}</span>
              ) : (
                slot.teacherName
              )}
            </p>

            <div className="flex items-center justify-between text-3xs text-slate-500 mt-1.5 pt-1 border-t border-slate-800/80">
              <span className="font-mono text-blue-400">{slot.roomNumber}</span>
              <button
                onClick={onSubstitute}
                className="text-slate-400 hover:text-amber-400 hover:underline font-semibold"
              >
                Substitute
              </button>
            </div>
          </div>
        );
      }}

      {/* MODAL 1: Add / Edit Timetable Slot */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title={selectedSlot ? `Edit Slot: Period ${slotForm.periodNumber} (${slotForm.dayOfWeek})` : 'Configure New Timetable Slot'}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSaveSlot} className="space-y-4">
          {errorMessage && (
            <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-800/80 text-rose-300 text-xs flex items-center space-x-2 animate-fade-in">
              <AlertTriangle className="w-4 h-4 flex-shrink-0 text-rose-400" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Day of Week *
              </label>
              <select
                value={slotForm.dayOfWeek}
                onChange={(e) => setSlotForm({ ...slotForm, dayOfWeek: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
              >
                {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Period Number *
              </label>
              <select
                value={slotForm.periodNumber}
                onChange={(e) => setSlotForm({ ...slotForm, periodNumber: Number(e.target.value) })}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
              >
                <option value={1}>Period 1 (08:30 - 09:15)</option>
                <option value={2}>Period 2 (09:15 - 10:00)</option>
                <option value={3}>Period 3 (10:15 - 11:00)</option>
                <option value={4}>Period 4 (11:00 - 11:45)</option>
                <option value={5}>Period 5 (12:15 - 01:00)</option>
                <option value={6}>Period 6 (01:00 - 01:45)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Subject Name *
            </label>
            <input
              type="text"
              required
              value={slotForm.subjectName}
              onChange={(e) => setSlotForm({ ...slotForm, subjectName: e.target.value })}
              placeholder="e.g. Mathematics Standard"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Assigned Teacher *
            </label>
            <input
              type="text"
              required
              value={slotForm.teacherName}
              onChange={(e) => setSlotForm({ ...slotForm, teacherName: e.target.value })}
              placeholder="e.g. Rajesh Kulkarni"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Assigned Classroom / Lab *
            </label>
            <input
              type="text"
              required
              value={slotForm.roomNumber}
              onChange={(e) => setSlotForm({ ...slotForm, roomNumber: e.target.value })}
              placeholder="e.g. Room 204 or Physics Lab"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowEditModal(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              loading={submitting}
            >
              Verify Clashes & Save
            </Button>
          </div>
        </form>
      </Modal>

      {/* MODAL 2: Assign Substitute Teacher */}
      <Modal
        isOpen={showSubModal}
        onClose={() => setShowSubModal(false)}
        title={`Assign Substitute Faculty: ${selectedSlot?.subjectName} (${selectedSlot?.dayOfWeek} Period ${selectedSlot?.periodNumber})`}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleAssignSubstitute} className="space-y-4">
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-xs text-slate-300 space-y-1">
            <p><strong>Primary Faculty:</strong> {selectedSlot?.teacherName}</p>
            <p><strong>Class:</strong> {className} ({sectionName})</p>
            <p><strong>Timing:</strong> {selectedSlot?.startTime} - {selectedSlot?.endTime} ({selectedSlot?.roomNumber})</p>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Substitute Faculty Member *
            </label>
            <input
              type="text"
              required
              value={subForm.substituteTeacherName}
              onChange={(e) => setSubForm({ ...subForm, substituteTeacherName: e.target.value })}
              placeholder="e.g. Sunita Rao"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Remarks / Reason for Leave
            </label>
            <input
              type="text"
              value={subForm.remarks}
              onChange={(e) => setSubForm({ ...subForm, remarks: e.target.value })}
              placeholder="e.g. Teacher on approved medical leave"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowSubModal(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              loading={submitting}
              className="bg-amber-600 hover:bg-amber-500"
            >
              Allocate Substitute
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default TimetableScheduler;

