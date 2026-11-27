import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingSkeleton from '../../components/feedback/LoadingSkeleton';
import {
  Users,
  CreditCard,
  Calendar,
  BookOpen,
  Award,
  Bell,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileText,
  Download,
  PlusCircle,
  Send
} from 'lucide-react';

export const ParentDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedChildId, setSelectedChildId] = useState(null);
  const [showPayModal, setShowPayModal] = useState(false);
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [showCertModal, setShowCertModal] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  // Leave Form
  const [leaveForm, setLeaveForm] = useState({
    leaveType: 'Medical',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    reason: ''
  });

  // Certificate Form
  const [certType, setCertType] = useState('Bonafide_Certificate');
  const [certPurpose, setCertPurpose] = useState('Passport Verification');

  const fetchParentDashboard = async (childId) => {
    try {
      setLoading(true);
      const res = await api.get('/portal/parent/dashboard', {
        params: { childId }
      });
      if (res.data.success) {
        setData(res.data.data);
        if (!selectedChildId && res.data.data.activeChild) {
          setSelectedChildId(res.data.data.activeChild._id);
        }
      }
    } catch (err) {
      console.error('Error fetching parent portal:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchParentDashboard(selectedChildId);
  }, [selectedChildId]);

  const handlePayFee = async (e) => {
    e.preventDefault();
    if (!selectedInvoice) return;

    try {
      const res = await api.post('/portal/parent/pay-fee', {
        invoiceId: selectedInvoice._id,
        amount: selectedInvoice.balanceAmount || selectedInvoice.totalAmount,
        paymentMode: 'UPI (Google Pay / PhonePe)'
      });
      if (res.data.success) {
        setShowPayModal(false);
        alert(`Payment successful! Receipt #: ${res.data.receiptNumber}`);
        fetchParentDashboard(selectedChildId);
      }
    } catch (err) {
      alert(`Payment error: ${err.message}`);
    }
  };

  const handleApplyLeave = async (e) => {
    e.preventDefault();
    if (!data?.activeChild?._id) return;

    try {
      const res = await api.post('/portal/parent/apply-leave', {
        studentId: data.activeChild._id,
        ...leaveForm
      });
      if (res.data.success) {
        setShowLeaveModal(false);
        setLeaveForm({
          leaveType: 'Medical',
          startDate: new Date().toISOString().split('T')[0],
          endDate: new Date().toISOString().split('T')[0],
          reason: ''
        });
        alert('Student leave application submitted successfully to class teacher.');
        fetchParentDashboard(selectedChildId);
      }
    } catch (err) {
      alert(`Leave application failed: ${err.message}`);
    }
  };

  const handleRequestCert = async (e) => {
    e.preventDefault();
    if (!data?.activeChild?._id) return;

    try {
      const res = await api.post('/portal/parent/request-certificate', {
        studentId: data.activeChild._id,
        certificateType: certType,
        purpose: certPurpose
      });
      if (res.data.success) {
        setShowCertModal(false);
        alert('Certificate request received by administrative desk.');
      }
    } catch (err) {
      alert(`Certificate request failed: ${err.message}`);
    }
  };

  if (loading) {
    return <LoadingSkeleton lines={8} />;
  }

  const {
    parent = {},
    children = [],
    activeChild = {},
    feeInvoices = [],
    homeworkList = [],
    leaveApplications = [],
    notices = []
  } = data || {};

  return (
    <div className="space-y-6">
      {/* Top Banner with Multi-Child Switcher */}
      <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3.5">
          <img
            src="/assets/school-logo.png"
            alt="Career Convent Logo"
            className="w-12 h-12 object-contain rounded-2xl bg-white p-1 border border-slate-200 shadow-xs flex-shrink-0"
          />
          <div>
            <div className="flex items-center space-x-2">
              <Badge variant="primary" size="xs">Parent & Guardian Portal</Badge>
              <span className="text-2xs text-slate-500 font-semibold">Career Convent High School Garhi</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 mt-1 tracking-tight">
              Welcome, {parent.fatherName || 'Parent / Guardian'}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Career Convent High School Garhi • Real-time academic tracking, attendance, and online fee payments
            </p>
          </div>
        </div>

        {/* Multi-Child Selector Buttons */}
        <div className="flex items-center space-x-2 bg-slate-800/80 p-1.5 rounded-2xl border border-slate-700/80">
          <span className="text-2xs font-semibold text-slate-400 px-2 uppercase tracking-wider">
            Child:
          </span>
          {children.map((c) => (
            <button
              key={c._id}
              onClick={() => setSelectedChildId(c._id)}
              className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all ${
                activeChild._id === c._id
                  ? 'bg-brand-600 text-white shadow-md shadow-brand-500/30'
                  : 'text-slate-300 hover:bg-slate-700/60'
              }`}
            >
              {c.firstName} ({c.admissionNumber})
            </button>
          ))}
        </div>
      </div>

      {/* Active Child Overview Card */}
      {activeChild && (
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
            <p className="text-2xs font-semibold text-slate-400 uppercase tracking-wider">Class & Roll No</p>
            <h4 className="text-xl font-bold text-slate-900 dark:text-white mt-1">
              {activeChild.className} - {activeChild.sectionName}
            </h4>
            <p className="text-2xs text-brand-600 dark:text-brand-400 font-semibold mt-0.5">Roll #{activeChild.rollNumber}</p>
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
            <p className="text-2xs font-semibold text-slate-400 uppercase tracking-wider">Attendance Rate</p>
            <h4 className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
              {activeChild.attendanceRate || 94.2}%
            </h4>
            <p className="text-2xs text-slate-400 mt-0.5">Morning Gate Entry Confirmed</p>
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
            <p className="text-2xs font-semibold text-slate-400 uppercase tracking-wider">MP Board Standing</p>
            <h4 className="text-xl font-bold text-indigo-600 dark:text-indigo-400 mt-1">
              {activeChild.rank || '2nd in Class'}
            </h4>
            <p className="text-2xs text-slate-400 mt-0.5">Grade A1 (92.8% Aggregate)</p>
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col justify-between">
            <div>
              <p className="text-2xs font-semibold text-slate-400 uppercase tracking-wider">Quick Actions</p>
              <p className="text-xs font-bold text-slate-900 dark:text-white mt-1">School Applications</p>
            </div>
            <div className="flex items-center space-x-2 mt-2">
              <Button size="sm" variant="secondary" onClick={() => setShowLeaveModal(true)} className="text-2xs py-1 px-2.5">
                Apply Leave
              </Button>
              <Button size="sm" variant="outline" onClick={() => setShowCertModal(true)} className="text-2xs py-1 px-2.5">
                Request Cert
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Main Grid: Fees & Digital Homework */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Online Fee Invoicing & Settlement */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                School Tuition Fees & Instant Payments
              </h3>
              <p className="text-xs text-slate-400">Quarterly billing with automated digital receipts</p>
            </div>
            <Badge variant="primary" size="xs">
              UPI & Cards
            </Badge>
          </div>

          <div className="space-y-3">
            {feeInvoices.length === 0 ? (
              <p className="text-xs text-slate-400">No invoices generated for this student.</p>
            ) : (
              feeInvoices.map((inv) => (
                <div
                  key={inv._id}
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-850/60 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between"
                >
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-mono text-xs font-bold text-slate-900 dark:text-white">
                        {inv.invoiceNumber}
                      </span>
                      <Badge variant={inv.status === 'Paid' ? 'success' : 'warning'} size="xs">
                        {inv.status}
                      </Badge>
                    </div>
                    <p className="text-2xs text-slate-400 mt-0.5">{inv.billingCycle}</p>
                    <p className="text-2xs text-slate-500">Due Date: {inv.dueDate}</p>
                  </div>

                  <div className="text-right">
                    <p className="text-xs font-bold text-slate-900 dark:text-white">
                      ₹{Number(inv.totalAmount).toLocaleString('en-IN')}
                    </p>
                    {inv.status !== 'Paid' ? (
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => {
                          setSelectedInvoice(inv);
                          setShowPayModal(true);
                        }}
                        className="text-2xs py-1 px-3 mt-1.5"
                      >
                        Pay Online (₹{Number(inv.balanceAmount || inv.totalAmount).toLocaleString('en-IN')})
                      </Button>
                    ) : (
                      <span className="text-2xs font-semibold text-emerald-600 dark:text-emerald-400 block mt-1">
                        Settled & Verified
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Assigned Homework & Digital Classroom Tasks */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Child Homework & Digital LMS Tasks
              </h3>
              <p className="text-xs text-slate-400">Classwork assigned by subject faculty</p>
            </div>
            <BookOpen className="w-4 h-4 text-brand-500" />
          </div>

          <div className="space-y-3">
            {homeworkList.length === 0 ? (
              <p className="text-xs text-slate-400">No active homework assignments.</p>
            ) : (
              homeworkList.map((hw) => (
                <div
                  key={hw._id}
                  className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-850/60 border border-slate-200/80 dark:border-slate-800"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-2xs font-bold text-brand-600 dark:text-brand-400 uppercase">
                      {hw.subjectName}
                    </span>
                    <span className="text-2xs text-rose-600 dark:text-rose-400 font-semibold">
                      Due: {hw.dueDate}
                    </span>
                  </div>
                  <h4 className="text-xs font-semibold text-slate-900 dark:text-white mt-1">
                    {hw.title}
                  </h4>
                  <p className="text-2xs text-slate-400 mt-0.5 line-clamp-2">
                    {hw.description}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Modal: Pay Fee Online */}
      <Modal
        isOpen={showPayModal}
        onClose={() => setShowPayModal(false)}
        title="Institutional Online Fee Payment Gateway"
      >
        <form onSubmit={handlePayFee} className="space-y-4 text-xs">
          <div className="p-4 rounded-2xl bg-brand-50 dark:bg-brand-950/60 border border-brand-200 dark:border-brand-800 text-brand-900 dark:text-brand-200">
            <p className="text-2xs font-semibold uppercase tracking-wider">Invoice Details</p>
            <p className="text-sm font-bold mt-0.5">{selectedInvoice?.invoiceNumber} - {selectedInvoice?.billingCycle}</p>
            <p className="text-xs font-semibold mt-1">
              Payable Amount: ₹{Number(selectedInvoice?.balanceAmount || selectedInvoice?.totalAmount || 0).toLocaleString('en-IN')}
            </p>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-2xs mb-1">
              Select Payment Mode
            </label>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <label className="p-3 rounded-xl border border-brand-500 bg-brand-50/50 dark:bg-brand-950/40 flex items-center space-x-2 cursor-pointer">
                <input type="radio" name="payMode" defaultChecked />
                <span className="font-semibold text-brand-900 dark:text-brand-300">UPI (Google Pay / PhonePe / Paytm)</span>
              </label>
              <label className="p-3 rounded-xl border border-slate-300 dark:border-slate-700 flex items-center space-x-2 cursor-pointer">
                <input type="radio" name="payMode" />
                <span className="font-semibold text-slate-700 dark:text-slate-300">Debit / Credit Card</span>
              </label>
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button variant="secondary" size="sm" onClick={() => setShowPayModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit">
              Confirm & Settle Payment (Simulate Gateway)
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal: Apply Student Leave */}
      <Modal
        isOpen={showLeaveModal}
        onClose={() => setShowLeaveModal(false)}
        title="Apply for Student Leave"
      >
        <form onSubmit={handleApplyLeave} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-2xs mb-1">
              Reason Category
            </label>
            <select
              value={leaveForm.leaveType}
              onChange={(e) => setLeaveForm({ ...leaveForm, leaveType: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
            >
              <option value="Medical">Medical Illness / Prescribed Rest</option>
              <option value="Casual">Family Event / Emergency</option>
              <option value="Planned">Out of Station Travel</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-2xs mb-1">
                From Date
              </label>
              <input
                type="date"
                required
                value={leaveForm.startDate}
                onChange={(e) => setLeaveForm({ ...leaveForm, startDate: e.target.value })}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-2xs mb-1">
                To Date
              </label>
              <input
                type="date"
                required
                value={leaveForm.endDate}
                onChange={(e) => setLeaveForm({ ...leaveForm, endDate: e.target.value })}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-2xs mb-1">
              Detailed Reason / Note to Class Teacher *
            </label>
            <textarea
              required
              rows={3}
              value={leaveForm.reason}
              onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })}
              placeholder="e.g. Aarav has a viral fever. Doctor advised 2 days of bed rest."
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
            />
          </div>

          <div className="flex justify-end space-x-2 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button variant="secondary" size="sm" onClick={() => setShowLeaveModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit">
              Submit Leave Application
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal: Request Certificate */}
      <Modal
        isOpen={showCertModal}
        onClose={() => setShowCertModal(false)}
        title="Request Official School Certificate"
      >
        <form onSubmit={handleRequestCert} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-2xs mb-1">
              Certificate Category
            </label>
            <select
              value={certType}
              onChange={(e) => setCertType(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
            >
              <option value="Bonafide_Certificate">Bonafide Student Certificate</option>
              <option value="Transfer_Certificate">School Transfer Certificate (TC)</option>
              <option value="Character_Certificate">Character & Conduct Certificate</option>
              <option value="Fee_Certificate">Annual Fee Paid Certificate (ITR Proof)</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-2xs mb-1">
              Purpose of Request
            </label>
            <input
              type="text"
              required
              value={certPurpose}
              onChange={(e) => setCertPurpose(e.target.value)}
              placeholder="e.g. Passport application / Visa documentation"
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
            />
          </div>

          <div className="flex justify-end space-x-2 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button variant="secondary" size="sm" onClick={() => setShowCertModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit">
              Submit Request to Office
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ParentDashboard;

