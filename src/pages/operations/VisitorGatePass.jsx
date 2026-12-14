import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingSkeleton from '../../components/feedback/LoadingSkeleton';
import {
  DoorOpen,
  PlusCircle,
  CheckCircle,
  ShieldCheck,
  UserCheck
} from 'lucide-react';

export const VisitorGatePass = () => {
  const [passes, setPasses] = useState([]);
  const [activeCheckins, setActiveCheckins] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showIssueModal, setShowIssueModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [actionSuccess, setActionSuccess] = useState('');

  const [issueForm, setIssueForm] = useState({
    visitorName: 'Devendra Joshi',
    visitorPhone: '+91 98200 44556',
    purposeOfVisit: 'Parent Teacher Consultation',
    personToMeet: 'Principal Dr. Meenakshi Sundaram',
    idProofType: 'Aadhaar Card'
  });

  const fetchPasses = async () => {
    try {
      setLoading(true);
      const res = await api.get('/operations/visitors/passes');
      if (res.data.success) {
        setPasses(res.data.data);
        setActiveCheckins(res.data.activeCheckins || 0);
      }
    } catch (err) {
      console.error('Error fetching visitor passes:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPasses();
  }, []);

  const handleIssuePass = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const res = await api.post('/operations/visitors/issue', issueForm);
      if (res.data.success) {
        setActionSuccess(res.data.message);
        setShowIssueModal(false);
        fetchPasses();
        setTimeout(() => setActionSuccess(''), 4000);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error issuing visitor pass');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckout = async (passId) => {
    try {
      const res = await api.post('/operations/visitors/checkout', { passId });
      if (res.data.success) {
        setActionSuccess(res.data.message);
        fetchPasses();
        setTimeout(() => setActionSuccess(''), 4000);
      }
    } catch (err) {
      alert('Error checking out visitor');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/95 p-6 rounded-3xl border border-slate-200/90 shadow-sm">
        <div>
          <div className="flex items-center space-x-2 text-brand-700 text-xs font-bold uppercase tracking-wider mb-1">
            <DoorOpen className="w-4 h-4 text-brand-600" />
            <span>Campus Security & Gate Access</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Visitor Registry, Digital Gate Pass & Early Departures
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            Career Convent High School Garhi • Visitor ID verification, purpose authorization & campus check-out timestamps.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="primary" icon={PlusCircle} onClick={() => setShowIssueModal(true)} size="sm">
            Issue Gate Pass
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

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white/95 border border-slate-200/90 p-5 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Visitors Currently on Campus</span>
            <UserCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-2xl font-black text-emerald-700 font-mono">{activeCheckins} Active Passes</div>
          <span className="text-2xs text-slate-500 mt-1 block">Live Authorized Campus Presence</span>
        </div>

        <div className="bg-white/95 border border-slate-200/90 p-5 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Passes Today</span>
            <DoorOpen className="w-4 h-4 text-brand-600" />
          </div>
          <div className="mt-2 text-2xl font-black text-slate-900 font-mono">{passes.length} Logged</div>
          <span className="text-2xs text-slate-500 mt-1 block">Main Gate Check-Ins</span>
        </div>

        <div className="bg-white/95 border border-slate-200/90 p-5 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Security Gate Personnel</span>
            <ShieldCheck className="w-4 h-4 text-purple-600" />
          </div>
          <div className="mt-2 text-2xl font-black text-purple-700">2 Guards On Duty</div>
          <span className="text-2xs text-slate-500 mt-1 block">Main Campus Gate Security</span>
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
                  <th className="py-3.5 px-4">Pass # & Visitor Name</th>
                  <th className="py-3.5 px-4">Contact Phone</th>
                  <th className="py-3.5 px-4">Purpose of Visit</th>
                  <th className="py-3.5 px-4">Host to Meet</th>
                  <th className="py-3.5 px-4">Check-In Time</th>
                  <th className="py-3.5 px-4">Gate Status</th>
                  <th className="py-3.5 px-4 text-right">Gate Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {passes.map((p) => (
                  <tr key={p._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900 text-sm">{p.visitorName}</div>
                      <div className="font-mono font-bold text-2xs text-brand-700">{p.passNumber} • {p.idProofType}</div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-700">{p.visitorPhone}</td>
                    <td className="py-3.5 px-4 text-slate-800 font-medium">{p.purposeOfVisit}</td>
                    <td className="py-3.5 px-4 text-slate-700 font-semibold">{p.personToMeet}</td>
                    <td className="py-3.5 px-4 font-mono text-slate-500">
                      {new Date(p.checkInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="py-3.5 px-4">
                      {p.status === 'Checked_In' ? <Badge variant="emerald" dot>On Campus</Badge> : <Badge variant="neutral">Departed</Badge>}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {p.status === 'Checked_In' ? (
                        <button
                          onClick={() => handleCheckout(p._id)}
                          className="px-3 py-1.5 text-xs font-bold rounded-xl bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-600 hover:text-white transition-colors"
                        >
                          Check Out
                        </button>
                      ) : (
                        <span className="text-2xs text-slate-500 font-mono">
                          Exited: {new Date(p.checkOutTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal isOpen={showIssueModal} onClose={() => setShowIssueModal(false)} title="Issue Digital Campus Visitor Gate Pass" maxWidth="max-w-md">
        <form onSubmit={handleIssuePass} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Visitor Full Name *</label>
            <input
              type="text"
              required
              value={issueForm.visitorName}
              onChange={(e) => setIssueForm({ ...issueForm, visitorName: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-brand-600"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Mobile Contact Phone *</label>
            <input
              type="tel"
              required
              value={issueForm.visitorPhone}
              onChange={(e) => setIssueForm({ ...issueForm, visitorPhone: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-brand-600"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Purpose of Visit *</label>
            <select
              value={issueForm.purposeOfVisit}
              onChange={(e) => setIssueForm({ ...issueForm, purposeOfVisit: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-brand-600 font-medium"
            >
              <option value="Parent Teacher Consultation">Parent Teacher Consultation</option>
              <option value="Admission Inquiry Consultation">Admission Inquiry Consultation</option>
              <option value="Vendor / Courier Delivery">Vendor / Courier Delivery</option>
              <option value="Official Meeting with Management">Official Meeting with Management</option>
              <option value="Student Early Pickup">Student Early Pickup</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Person to Meet / Host *</label>
            <input
              type="text"
              required
              value={issueForm.personToMeet}
              onChange={(e) => setIssueForm({ ...issueForm, personToMeet: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-brand-600"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Government ID Proof Presented *</label>
            <select
              value={issueForm.idProofType}
              onChange={(e) => setIssueForm({ ...issueForm, idProofType: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-brand-600"
            >
              <option value="Aadhaar Card">Aadhaar Card</option>
              <option value="Driving License">Driving License</option>
              <option value="Voter ID Card">Voter ID Card</option>
              <option value="Passport">Passport</option>
            </select>
          </div>

          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-200">
            <Button type="button" variant="secondary" size="sm" onClick={() => setShowIssueModal(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" loading={submitting}>
              Authorize Gate Pass
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default VisitorGatePass;
