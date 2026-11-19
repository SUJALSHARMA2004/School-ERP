import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingSkeleton from '../../components/feedback/LoadingSkeleton';
import {
  DoorOpen,
  PlusCircle,
  Search,
  CheckCircle,
  Clock,
  QrCode,
  ShieldCheck,
  UserCheck,
  Printer,
  Phone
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
    personToMeet: 'Principal Dr. Manisha Mathur',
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
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-blue-950/70 via-slate-900 to-indigo-950/50 p-6 rounded-2xl border border-blue-800/40 shadow-xl">
        <div>
          <div className="flex items-center space-x-2 text-blue-400 text-xs font-semibold uppercase tracking-wider mb-1">
            <DoorOpen className="w-4 h-4" />
            <span>Campus Security & Gate Access</span>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Visitor Registry, Digital Gate Pass & Early Departures
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            Visitor identity verification, purpose authorization, digital QR badge generation, and campus departure timestamps.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="primary"
            icon={PlusCircle}
            onClick={() => setShowIssueModal(true)}
            size="sm"
            className="bg-blue-600 hover:bg-blue-500 shadow-md shadow-blue-600/30"
          >
            Issue Gate Pass
          </Button>
        </div>
      </div>

      {/* Success Notification Alert */}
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
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Visitors Currently on Campus</span>
            <UserCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-emerald-400 font-mono">
            {activeCheckins} Active Passes
          </div>
          <span className="text-2xs text-slate-400 mt-1 block">Live Authorized Campus Presence</span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Total Passes Today</span>
            <DoorOpen className="w-4 h-4 text-blue-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-white font-mono">
            {passes.length} Logged
          </div>
          <span className="text-2xs text-slate-400 mt-1 block">Main Gate 1 & 2 Check-Ins</span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Security Gate Personnel</span>
            <ShieldCheck className="w-4 h-4 text-purple-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-purple-400">
            2 Guards On Duty
          </div>
          <span className="text-2xs text-slate-400 mt-1 block">Havildar Ranveer Singh (Gate 1)</span>
        </div>
      </div>

      {/* Passes Table */}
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
                  <th className="py-3.5 px-4">Pass # & Visitor Name</th>
                  <th className="py-3.5 px-4">Contact Phone</th>
                  <th className="py-3.5 px-4">Purpose of Visit</th>
                  <th className="py-3.5 px-4">Host to Meet</th>
                  <th className="py-3.5 px-4">Check-In Time</th>
                  <th className="py-3.5 px-4">Gate Status</th>
                  <th className="py-3.5 px-4 text-right">Gate Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {passes.map((p) => (
                  <tr key={p._id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-white text-sm">{p.visitorName}</div>
                      <div className="font-mono text-2xs text-blue-400">{p.passNumber} • {p.idProofType}</div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-300">{p.visitorPhone}</td>
                    <td className="py-3.5 px-4 text-slate-200">{p.purposeOfVisit}</td>
                    <td className="py-3.5 px-4 text-slate-300 font-medium">{p.personToMeet}</td>
                    <td className="py-3.5 px-4 font-mono text-slate-400">
                      {new Date(p.checkInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="py-3.5 px-4">
                      {p.status === 'Checked_In' ? (
                        <Badge variant="emerald" dot>On Campus</Badge>
                      ) : (
                        <Badge variant="neutral">Departed</Badge>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {p.status === 'Checked_In' ? (
                        <button
                          onClick={() => handleCheckout(p._id)}
                          className="px-3 py-1 text-xs font-semibold rounded-lg bg-slate-800 text-rose-400 hover:bg-rose-600 hover:text-white transition-colors"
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

      {/* MODAL: Issue Visitor Gate Pass */}
      <Modal
        isOpen={showIssueModal}
        onClose={() => setShowIssueModal(false)}
        title="Issue Digital Campus Visitor Gate Pass"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleIssuePass} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Visitor Full Name *
            </label>
            <input
              type="text"
              required
              value={issueForm.visitorName}
              onChange={(e) => setIssueForm({ ...issueForm, visitorName: e.target.value })}
              placeholder="e.g. Devendra Joshi"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Mobile Contact Phone *
            </label>
            <input
              type="tel"
              required
              value={issueForm.visitorPhone}
              onChange={(e) => setIssueForm({ ...issueForm, visitorPhone: e.target.value })}
              placeholder="+91 98200 44556"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Purpose of Visit *
            </label>
            <select
              value={issueForm.purposeOfVisit}
              onChange={(e) => setIssueForm({ ...issueForm, purposeOfVisit: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-white focus:outline-none focus:border-blue-500 font-medium"
            >
              <option value="Parent Teacher Consultation">Parent Teacher Consultation</option>
              <option value="Admission Inquiry Consultation">Admission Inquiry Consultation</option>
              <option value="Vendor / Courier Delivery">Vendor / Courier Delivery</option>
              <option value="Official Meeting with Management">Official Meeting with Management</option>
              <option value="Student Early Pickup">Student Early Pickup</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Person to Meet / Host *
            </label>
            <input
              type="text"
              required
              value={issueForm.personToMeet}
              onChange={(e) => setIssueForm({ ...issueForm, personToMeet: e.target.value })}
              placeholder="e.g. Principal Dr. Manisha Mathur"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Government ID Proof Presented *
            </label>
            <select
              value={issueForm.idProofType}
              onChange={(e) => setIssueForm({ ...issueForm, idProofType: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
            >
              <option value="Aadhaar Card">Aadhaar Card</option>
              <option value="Driving License">Driving License</option>
              <option value="Voter ID Card">Voter ID Card</option>
              <option value="Passport">Passport</option>
            </select>
          </div>

          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowIssueModal(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              loading={submitting}
              className="bg-blue-600 hover:bg-blue-500"
            >
              Authorize Gate Pass
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default VisitorGatePass;

