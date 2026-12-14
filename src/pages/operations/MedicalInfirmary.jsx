import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingSkeleton from '../../components/feedback/LoadingSkeleton';
import {
  HeartPulse,
  PlusCircle,
  CheckCircle,
  ShieldCheck,
  Phone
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
      if (res.data.success) setVisits(res.data.data);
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
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/95 p-6 rounded-3xl border border-slate-200/90 shadow-sm">
        <div>
          <div className="flex items-center space-x-2 text-rose-700 text-xs font-bold uppercase tracking-wider mb-1">
            <HeartPulse className="w-4 h-4 text-rose-600" />
            <span>Health & Medical Infirmary</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Campus Infirmary Register, Vitals & Health Care
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            Career Convent High School Garhi • Student medical profiles, allergy alerts, first-aid logs & parent notifications.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="primary" icon={PlusCircle} onClick={() => setShowLogModal(true)} size="sm" className="bg-rose-600 hover:bg-rose-700">
            Log Infirmary Visit
          </Button>
        </div>
      </div>

      {actionSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <CheckCircle className="w-5 h-5 flex-shrink-0 text-emerald-600" />
            <span className="text-sm font-semibold">{actionSuccess}</span>
          </div>
          <button onClick={() => setActionSuccess('')} className="text-xs text-emerald-700 font-bold uppercase">
            Dismiss
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white/95 border border-slate-200/90 p-5 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Visits (MTD)</span>
            <HeartPulse className="w-4 h-4 text-rose-600" />
          </div>
          <div className="mt-2 text-2xl font-black text-slate-900 font-mono">{visits.length} Clinical Logs</div>
          <span className="text-2xs text-slate-500 mt-1 block">First-Aid & General Checkups</span>
        </div>

        <div className="bg-white/95 border border-slate-200/90 p-5 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Resolution Rate</span>
            <CheckCircle className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-2xl font-black text-emerald-600">100% Resolved</div>
          <span className="text-2xs text-slate-500 mt-1 block">Discharged back to class</span>
        </div>

        <div className="bg-white/95 border border-slate-200/90 p-5 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Parent Alerts Sent</span>
            <Phone className="w-4 h-4 text-brand-600" />
          </div>
          <div className="mt-2 text-2xl font-black text-brand-700 font-mono">
            {visits.filter(v => v.parentNotified).length} Notified
          </div>
          <span className="text-2xs text-slate-500 mt-1 block">Instant WhatsApp / SMS</span>
        </div>

        <div className="bg-white/95 border border-slate-200/90 p-5 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Staff On Duty</span>
            <ShieldCheck className="w-4 h-4 text-purple-600" />
          </div>
          <div className="mt-2 text-2xl font-black text-slate-900">2 Staff RNs</div>
          <span className="text-2xs text-slate-500 mt-1 block">Full-Time Registered Nurses</span>
        </div>
      </div>

      <div className="bg-white/95 border border-slate-200/90 rounded-3xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-8 space-y-3">
            <LoadingSkeleton className="h-6 w-1/3" />
            <LoadingSkeleton className="h-10 w-full" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 uppercase tracking-wider text-2xs font-bold text-slate-500 border-b border-slate-200">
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
              <tbody className="divide-y divide-slate-100">
                {visits.map((v) => (
                  <tr key={v._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900 text-sm">{v.studentName}</div>
                      <div className="text-2xs text-slate-500 font-mono">{v.admissionNumber} • {v.className}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-bold text-rose-700 text-xs px-2 py-0.5 rounded-lg bg-rose-50 border border-rose-200">
                        {v.bloodGroup}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-800 font-medium">{v.symptoms}</td>
                    <td className="py-3.5 px-4 text-slate-600 max-w-xs truncate">{v.treatmentAdministered}</td>
                    <td className="py-3.5 px-4 text-slate-500 text-2xs">{v.nurseName}</td>
                    <td className="py-3.5 px-4">
                      {v.parentNotified ? (
                        <span className="text-emerald-700 font-bold text-2xs flex items-center">
                          <CheckCircle className="w-3 h-3 mr-1" /> Yes (Sent)
                        </span>
                      ) : (
                        <span className="text-slate-400 text-2xs">Pending</span>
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

      <Modal isOpen={showLogModal} onClose={() => setShowLogModal(false)} title="Record Student Medical Infirmary Visit" maxWidth="max-w-lg">
        <form onSubmit={handleLogVisit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Student Name *</label>
              <input
                type="text"
                required
                value={visitForm.studentName}
                onChange={(e) => setVisitForm({ ...visitForm, studentName: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-rose-500"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Admission Number *</label>
              <input
                type="text"
                required
                value={visitForm.admissionNumber}
                onChange={(e) => setVisitForm({ ...visitForm, admissionNumber: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-rose-500 font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Class & Section *</label>
              <input
                type="text"
                required
                value={visitForm.className}
                onChange={(e) => setVisitForm({ ...visitForm, className: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-rose-500"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Blood Group *</label>
              <select
                value={visitForm.bloodGroup}
                onChange={(e) => setVisitForm({ ...visitForm, bloodGroup: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-rose-500 font-bold"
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
            <label className="text-xs font-bold text-slate-700 block mb-1">Symptoms Reported by Student *</label>
            <input
              type="text"
              required
              value={visitForm.symptoms}
              onChange={(e) => setVisitForm({ ...visitForm, symptoms: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-rose-500"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Clinical Treatment Given & Medicines *</label>
            <textarea
              rows={2}
              required
              value={visitForm.treatmentAdministered}
              onChange={(e) => setVisitForm({ ...visitForm, treatmentAdministered: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-rose-500"
            />
          </div>

          <div className="flex items-center space-x-2 pt-1">
            <input
              type="checkbox"
              id="notifyParent"
              checked={visitForm.parentNotified}
              onChange={(e) => setVisitForm({ ...visitForm, parentNotified: e.target.checked })}
              className="rounded border-slate-300 text-rose-600 focus:ring-0"
            />
            <label htmlFor="notifyParent" className="text-xs text-slate-700 font-semibold">
              Send Automated Parent SMS & WhatsApp Infirmary Notification
            </label>
          </div>

          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-200">
            <Button type="button" variant="secondary" size="sm" onClick={() => setShowLogModal(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" loading={submitting} className="bg-rose-600 hover:bg-rose-700">
              Record Infirmary Visit
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default MedicalInfirmary;
