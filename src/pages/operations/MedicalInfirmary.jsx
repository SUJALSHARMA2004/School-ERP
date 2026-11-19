import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingSkeleton from '../../components/feedback/LoadingSkeleton';
import {
  HeartPulse,
  PlusCircle,
  Search,
  CheckCircle,
  Clock,
  AlertTriangle,
  Users,
  ShieldCheck,
  Phone,
  Thermometer
} from 'lucide-react';

export const MedicalInfirmary = () => {
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showLogModal, setShowLogModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [actionSuccess, setActionSuccess] = useState('');

  const [visitForm, setVisitForm] = useState({
    studentName: 'Aarav Sharma',
    admissionNumber: 'ADM-2026-001',
    className: 'Class 10-A',
    bloodGroup: 'B+ Positive',
    knownAllergies: 'None',
    symptoms: 'Mild sports abrasion on left knee during relay sprint',
    treatmentAdministered: 'Betadine antiseptic dressing applied with sterile bandage. Given water and rested.',
    parentNotified: true
  });

  const fetchVisits = async () => {
    try {
      setLoading(true);
      const res = await api.get('/operations/medical/visits');
      if (res.data.success) {
        setVisits(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching medical visits:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVisits();
  }, []);

  const handleLogVisit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const res = await api.post('/operations/medical/visits', visitForm);
      if (res.data.success) {
        setActionSuccess(res.data.message);
        setShowLogModal(false);
        fetchVisits();
        setTimeout(() => setActionSuccess(''), 4000);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error recording infirmary visit');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-rose-950/70 via-slate-900 to-indigo-950/50 p-6 rounded-2xl border border-rose-800/40 shadow-xl">
        <div>
          <div className="flex items-center space-x-2 text-rose-400 text-xs font-semibold uppercase tracking-wider mb-1">
            <HeartPulse className="w-4 h-4" />
            <span>Health & Medical Infirmary</span>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Campus Infirmary Register, Vitals & Health Care
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            Confidential medical profiles, student allergy alerts, clinical first-aid records, and automated parent SMS notifications.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="primary"
            icon={PlusCircle}
            onClick={() => setShowLogModal(true)}
            size="sm"
            className="bg-rose-600 hover:bg-rose-500 shadow-md shadow-rose-600/30"
          >
            Log Infirmary Visit
          </Button>
        </div>
      </div>

      {/* Action Notification Alert */}
      {actionSuccess && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-between animate-fade-in">
          <div className="flex items-center space-x-3">
            <CheckCircle className="w-5 h-5 flex-shrink-0" />
            <span className="text-sm font-medium">{actionSuccess}</span>
          </div>
          <button
            onClick={() => setActionSuccess('')}
            className="text-xs text-emerald-400/80 hover:text-emerald-300 font-semibold uppercase"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Total Visits (MTD)</span>
            <HeartPulse className="w-4 h-4 text-rose-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-white font-mono">
            {visits.length} Clinical Logs
          </div>
          <span className="text-2xs text-slate-400 mt-1 block">First-Aid & General Checkups</span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Resolution Rate</span>
            <CheckCircle className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-emerald-400">
            100% Resolved
          </div>
          <span className="text-2xs text-slate-400 mt-1 block">Discharged back to class</span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Parent Alerts Sent</span>
            <Phone className="w-4 h-4 text-blue-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-blue-400 font-mono">
            {visits.filter(v => v.parentNotified).length} Notified
          </div>
          <span className="text-2xs text-slate-400 mt-1 block">Instant WhatsApp / SMS</span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Staff On Duty</span>
            <ShieldCheck className="w-4 h-4 text-purple-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-white">
            2 Staff RNs
          </div>
          <span className="text-2xs text-slate-400 mt-1 block">Full-Time Registered Nurses</span>
        </div>
      </div>

      {/* Visits Table */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-8 space-y-3">
            <LoadingSkeleton className="h-6 w-1/3" />
            <LoadingSkeleton className="h-10 w-full" />
            <LoadingSkeleton className="h-10 w-full" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-850/80 uppercase tracking-wider text-2xs font-semibold text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-3.5 px-4">Student & Class</th>
                  <th className="py-3.5 px-4">Blood Group</th>
                  <th className="py-3.5 px-4">Symptoms Reported</th>
                  <th className="py-3.5 px-4">Treatment Administered</th>
                  <th className="py-3.5 px-4">Attending Nurse</th>
                  <th className="py-3.5 px-4">Parent Notified</th>
                  <th className="py-3.5 px-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {visits.map((v) => (
                  <tr key={v._id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-white text-sm">{v.studentName}</div>
                      <div className="text-2xs text-slate-400 font-mono">{v.admissionNumber} • {v.className}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-bold text-rose-400 text-xs px-2 py-0.5 rounded bg-rose-500/10 border border-rose-500/30">
                        {v.bloodGroup}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-200">{v.symptoms}</td>
                    <td className="py-3.5 px-4 text-slate-300 max-w-xs truncate">{v.treatmentAdministered}</td>
                    <td className="py-3.5 px-4 text-slate-400 text-2xs">{v.nurseName}</td>
                    <td className="py-3.5 px-4">
                      {v.parentNotified ? (
                        <span className="text-emerald-400 font-semibold text-2xs flex items-center">
                          <CheckCircle className="w-3 h-3 mr-1" /> Yes (Sent)
                        </span>
                      ) : (
                        <span className="text-slate-500 text-2xs">Pending</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Badge variant="emerald" dot>Resolved</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL: Log Infirmary Visit */}
      <Modal
        isOpen={showLogModal}
        onClose={() => setShowLogModal(false)}
        title="Record Student Medical Infirmary Visit"
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleLogVisit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Student Name *
              </label>
              <input
                type="text"
                required
                value={visitForm.studentName}
                onChange={(e) => setVisitForm({ ...visitForm, studentName: e.target.value })}
                placeholder="e.g. Aarav Sharma"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Admission Number *
              </label>
              <input
                type="text"
                required
                value={visitForm.admissionNumber}
                onChange={(e) => setVisitForm({ ...visitForm, admissionNumber: e.target.value })}
                placeholder="e.g. ADM-2026-001"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-500 font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Class & Section *
              </label>
              <input
                type="text"
                required
                value={visitForm.className}
                onChange={(e) => setVisitForm({ ...visitForm, className: e.target.value })}
                placeholder="e.g. Class 10-A"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Blood Group *
              </label>
              <select
                value={visitForm.bloodGroup}
                onChange={(e) => setVisitForm({ ...visitForm, bloodGroup: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-white focus:outline-none focus:border-rose-500 font-bold"
              >
                <option value="B+ Positive">B+ Positive</option>
                <option value="A+ Positive">A+ Positive</option>
                <option value="O+ Positive">O+ Positive</option>
                <option value="AB+ Positive">AB+ Positive</option>
                <option value="O- Negative">O- Negative</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Symptoms Reported by Student *
            </label>
            <input
              type="text"
              required
              value={visitForm.symptoms}
              onChange={(e) => setVisitForm({ ...visitForm, symptoms: e.target.value })}
              placeholder="e.g. Sports abrasion on knee / Fever / Headache"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-500"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Clinical Treatment Given & Medicines *
            </label>
            <textarea
              rows={2}
              required
              value={visitForm.treatmentAdministered}
              onChange={(e) => setVisitForm({ ...visitForm, treatmentAdministered: e.target.value })}
              placeholder="e.g. Antiseptic dressing applied / Paracetamol 500mg given with ORS..."
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-500"
            />
          </div>

          <div className="flex items-center space-x-2 pt-1">
            <input
              type="checkbox"
              id="notifyParent"
              checked={visitForm.parentNotified}
              onChange={(e) => setVisitForm({ ...visitForm, parentNotified: e.target.checked })}
              className="rounded bg-slate-950 border-slate-700 text-rose-500 focus:ring-0"
            />
            <label htmlFor="notifyParent" className="text-xs text-slate-300 font-medium">
              Send Automated Parent SMS & WhatsApp Infirmary Notification
            </label>
          </div>

          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowLogModal(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              loading={submitting}
              className="bg-rose-600 hover:bg-rose-500"
            >
              Record Infirmary Visit
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default MedicalInfirmary;

