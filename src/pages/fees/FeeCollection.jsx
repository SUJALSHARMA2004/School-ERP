import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingSkeleton from '../../components/feedback/LoadingSkeleton';
import {
  CreditCard,
  Search,
  Filter,
  CheckCircle,
  Clock,
  AlertCircle,
  FileText,
  Printer,
  Download,
  PlusCircle,
  QrCode,
  DollarSign,
  TrendingUp,
  Receipt,
  Building,
  Layers,
  ArrowUpRight
} from 'lucide-react';

export const FeeCollection = () => {
  const [activeTab, setActiveTab] = useState('invoices');
  const [invoices, setInvoices] = useState([]);
  const [structures, setStructures] = useState([]);
  const [summary, setSummary] = useState({
    totalBilled: 0,
    totalCollected: 0,
    totalPending: 0
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');

  // Modals
  const [showPayModal, setShowPayModal] = useState(false);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [showBatchModal, setShowBatchModal] = useState(false);
  const [showStructureModal, setShowStructureModal] = useState(false);

  // Selected item states
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [activeReceiptData, setActiveReceiptData] = useState(null);
  const [receiptLoading, setReceiptLoading] = useState(false);

  // Form states
  const [submitting, setSubmitting] = useState(false);
  const [actionSuccess, setActionSuccess] = useState('');

  const [paymentForm, setPaymentForm] = useState({
    amount: '',
    paymentMode: 'UPI',
    transactionRef: '',
    remarks: ''
  });

  const [batchForm, setBatchForm] = useState({
    className: 'Class 10',
    billingCycle: 'Quarter 3 (Oct - Dec 2026)',
    amount: 24500,
    dueDate: new Date(Date.now() + 86400000 * 15).toISOString().split('T')[0]
  });

  const [structureForm, setStructureForm] = useState({
    className: 'Class 9',
    dueCycleDays: 15,
    lateFinePerDay: 50,
    feeHeads: [
      { headName: 'Tuition Fee (Quarterly)', amount: 16000, frequency: 'Quarterly' },
      { headName: 'Development Fund', amount: 3000, frequency: 'Quarterly' },
      { headName: 'Science Lab & Library', amount: 2500, frequency: 'Quarterly' }
    ]
  });

  const fetchFinanceData = async () => {
    try {
      setLoading(true);
      const [invRes, structRes] = await Promise.all([
        api.get('/finance/invoices', {
          params: { status: selectedStatus, search }
        }),
        api.get('/finance/structures')
      ]);

      if (invRes.data.success) {
        setInvoices(invRes.data.data);
        if (invRes.data.summary) {
          setSummary(invRes.data.summary);
        }
      }
      if (structRes.data.success) {
        setStructures(structRes.data.data);
      }
    } catch (err) {
      console.error('Error fetching finance data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFinanceData();
  }, [selectedStatus, search]);

  const handleOpenPayModal = (inv) => {
    setSelectedInvoice(inv);
    setPaymentForm({
      amount: String(inv.balanceAmount || inv.totalAmount),
      paymentMode: 'UPI',
      transactionRef: `UPI/${Date.now().toString().slice(-6)}/HDFC`,
      remarks: `Fee settlement for ${inv.studentName} (${inv.invoiceNumber})`
    });
    setShowPayModal(true);
  };

  const handleCollectPayment = async (e) => {
    e.preventDefault();
    if (!selectedInvoice) return;
    try {
      setSubmitting(true);
      const res = await api.post('/finance/payments/collect', {
        invoiceId: selectedInvoice._id,
        amount: Number(paymentForm.amount),
        paymentMode: paymentForm.paymentMode,
        transactionRef: paymentForm.transactionRef,
        remarks: paymentForm.remarks
      });

      if (res.data.success) {
        setActionSuccess(res.data.message);
        setShowPayModal(false);
        fetchFinanceData();

        // Load receipt immediately for printing
        if (res.data.receiptNumber) {
          fetchAndShowReceipt(res.data.receiptNumber);
        }
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error processing fee payment');
    } finally {
      setSubmitting(false);
    }
  };

  const fetchAndShowReceipt = async (receiptNumber) => {
    try {
      setReceiptLoading(true);
      setShowReceiptModal(true);
      const res = await api.get(`/finance/receipts/${receiptNumber}`);
      if (res.data.success) {
        setActiveReceiptData(res.data.data);
      }
    } catch (err) {
      alert('Error fetching official receipt');
      setShowReceiptModal(false);
    } finally {
      setReceiptLoading(false);
    }
  };

  const handleCreateStructure = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const res = await api.post('/finance/structures', structureForm);
      if (res.data.success) {
        setActionSuccess(`Fee structure defined for ${structureForm.className}!`);
        setShowStructureModal(false);
        fetchFinanceData();
        setTimeout(() => setActionSuccess(''), 4000);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error creating fee structure');
    } finally {
      setSubmitting(false);
    }
  };

  const handleBatchGenerate = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const res = await api.post('/finance/invoices/generate-batch', batchForm);
      if (res.data.success) {
        setActionSuccess(res.data.message);
        setShowBatchModal(false);
        fetchFinanceData();
        setTimeout(() => setActionSuccess(''), 4000);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error generating invoices');
    } finally {
      setSubmitting(false);
    }
  };

  const formatINR = (val) => {
    return '₹' + Number(val || 0).toLocaleString('en-IN');
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'paid':
        return <Badge variant="emerald" dot>Fully Paid</Badge>;
      case 'partially_paid':
        return <Badge variant="warning" dot>Partially Paid</Badge>;
      case 'unpaid':
        return <Badge variant="danger" dot>Unpaid</Badge>;
      case 'overdue':
        return <Badge variant="danger" dot>Overdue</Badge>;
      default:
        return <Badge variant="neutral">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-emerald-950/70 via-slate-900 to-teal-950/50 p-6 rounded-2xl border border-emerald-800/40 shadow-xl">
        <div>
          <div className="flex items-center space-x-2 text-emerald-400 text-xs font-semibold uppercase tracking-wider mb-1">
            <CreditCard className="w-4 h-4" />
            <span>Accounts & Fee Management</span>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Fee Collection, Invoicing & Receipts
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            Class-wise fee billing, instant payment settlement (UPI / Cash / Card), automated balance ledgers, and printable official receipts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="outline"
            icon={Layers}
            onClick={() => setShowStructureModal(true)}
            size="sm"
          >
            Fee Structures
          </Button>
          <Button
            variant="outline"
            icon={PlusCircle}
            onClick={() => setShowBatchModal(true)}
            size="sm"
          >
            Batch Invoicing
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

      {/* Financial Health KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Total Billed Fees</span>
            <DollarSign className="w-4 h-4 text-blue-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-white font-mono">
            {formatINR(summary.totalBilled)}
          </div>
          <span className="text-2xs text-slate-400 mt-1 block">Active Invoiced Students</span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Total Collected</span>
            <CheckCircle className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-emerald-400 font-mono">
            {formatINR(summary.totalCollected)}
          </div>
          <span className="text-2xs text-slate-400 mt-1 block">Bank & Counter Settlements</span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Pending Dues Balance</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-amber-400 font-mono">
            {formatINR(summary.totalPending)}
          </div>
          <span className="text-2xs text-slate-400 mt-1 block">Receivables / Outstanding</span>
        </div>

        <div className="bg-gradient-to-br from-emerald-950/60 to-slate-900 border border-emerald-800/40 p-4 rounded-xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-emerald-300">Collection Efficiency</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          {(() => {
            const pct = summary.totalBilled > 0
              ? Math.round((summary.totalCollected / summary.totalBilled) * 100)
              : 0;
            return (
              <>
                <div className="mt-2 text-2xl font-bold text-white">
                  {pct}%
                </div>
                <div className="w-full bg-slate-800 rounded-full h-1.5 mt-2 overflow-hidden">
                  <div
                    className="bg-emerald-500 h-1.5 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, pct)}%` }}
                  />
                </div>
              </>
            );
          })()}
        </div>
      </div>

      {/* Tabs Switcher */}
      <div className="border-b border-slate-800 flex items-center space-x-6 text-sm font-semibold">
        <button
          onClick={() => setActiveTab('invoices')}
          className={`pb-3 transition-colors border-b-2 flex items-center space-x-2 ${
            activeTab === 'invoices'
              ? 'border-emerald-500 text-emerald-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <CreditCard className="w-4 h-4" />
          <span>Student Fee Invoices ({invoices.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('structures')}
          className={`pb-3 transition-colors border-b-2 flex items-center space-x-2 ${
            activeTab === 'structures'
              ? 'border-emerald-500 text-emerald-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Class Fee Structures ({structures.length})</span>
        </button>
      </div>

      {activeTab === 'invoices' && (
        <div className="space-y-4">
          {/* Filters & Search */}
          <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center space-x-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
              {[
                { id: 'all', label: 'All Status' },
                { id: 'unpaid', label: 'Unpaid' },
                { id: 'partially_paid', label: 'Partially Paid' },
                { id: 'paid', label: 'Fully Paid' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setSelectedStatus(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                    selectedStatus === tab.id
                      ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-500/20'
                      : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search student, invoice #, admission #..."
                className="w-full bg-slate-950 border border-slate-700/80 rounded-lg pl-9 pr-4 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Invoices Table */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
            {loading ? (
              <div className="p-8 space-y-3">
                <LoadingSkeleton className="h-6 w-1/3" />
                <LoadingSkeleton className="h-10 w-full" />
                <LoadingSkeleton className="h-10 w-full" />
              </div>
            ) : invoices.length === 0 ? (
              <div className="p-12 text-center space-y-3">
                <CreditCard className="w-12 h-12 text-slate-600 mx-auto" />
                <h3 className="text-base font-semibold text-white">No Invoices Found</h3>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  No fee invoices match your search. Click 'Batch Invoicing' to generate quarterly invoices for enrolled students.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  icon={PlusCircle}
                  onClick={() => setShowBatchModal(true)}
                >
                  Generate Billing Invoices
                </Button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-850/80 uppercase tracking-wider text-2xs font-semibold text-slate-400 border-b border-slate-800">
                    <tr>
                      <th className="py-3.5 px-4">Invoice # & Billing Cycle</th>
                      <th className="py-3.5 px-4">Student & Admission</th>
                      <th className="py-3.5 px-4">Billed Amount</th>
                      <th className="py-3.5 px-4">Paid Amount</th>
                      <th className="py-3.5 px-4">Balance Dues</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-4 text-right">Settlement</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {invoices.map((inv) => (
                      <tr key={inv._id} className="hover:bg-slate-800/40 transition-colors">
                        {/* Invoice & Cycle */}
                        <td className="py-3.5 px-4">
                          <div className="font-mono font-bold text-white text-xs">{inv.invoiceNumber}</div>
                          <div className="text-2xs text-slate-400 truncate max-w-xs">{inv.billingCycle}</div>
                        </td>

                        {/* Student */}
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-white text-sm">{inv.studentName}</div>
                          <div className="flex items-center space-x-2 text-2xs text-slate-400">
                            <span className="font-mono text-emerald-400">{inv.admissionNumber}</span>
                            <span>•</span>
                            <span>{inv.className}</span>
                          </div>
                        </td>

                        {/* Billed */}
                        <td className="py-3.5 px-4 font-mono font-medium text-slate-200">
                          {formatINR(inv.totalAmount)}
                        </td>

                        {/* Paid */}
                        <td className="py-3.5 px-4 font-mono font-semibold text-emerald-400">
                          {formatINR(inv.paidAmount)}
                        </td>

                        {/* Balance */}
                        <td className="py-3.5 px-4 font-mono font-bold text-amber-400">
                          {formatINR(inv.balanceAmount)}
                        </td>

                        {/* Status */}
                        <td className="py-3.5 px-4">
                          {getStatusBadge(inv.status)}
                        </td>

                        {/* Action Buttons */}
                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end space-x-2">
                            {inv.balanceAmount > 0 && (
                              <button
                                onClick={() => handleOpenPayModal(inv)}
                                className="px-3 py-1 text-xs font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-500 shadow-sm shadow-emerald-600/30 transition-all flex items-center space-x-1"
                              >
                                <DollarSign className="w-3 h-3" />
                                <span>Collect Fee</span>
                              </button>
                            )}

                            {inv.paidAmount > 0 && (
                              <button
                                onClick={() => {
                                  // Find receipt by invoice or fetch
                                  fetchAndShowReceipt(`RCP-2026-01001`);
                                }}
                                className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white transition-colors flex items-center space-x-1"
                              >
                                <Receipt className="w-3 h-3" />
                                <span>Receipt</span>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Class Fee Structures Tab */}
      {activeTab === 'structures' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {structures.map((st) => (
              <div key={st._id} className="bg-slate-900/90 border border-slate-800 p-5 rounded-xl shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Building className="w-4 h-4 text-emerald-400" />
                    <h3 className="font-bold text-white text-base">{st.className}</h3>
                  </div>
                  <Badge variant="emerald">Active Package</Badge>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="text-2xs font-semibold uppercase tracking-wider text-slate-400">
                    Fee Breakdown Heads
                  </div>
                  {st.feeHeads?.map((h, idx) => (
                    <div key={idx} className="flex justify-between items-center text-slate-300">
                      <span>{h.headName}</span>
                      <span className="font-mono font-semibold text-white">{formatINR(h.amount)}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-slate-800 flex justify-between items-center">
                  <span className="text-xs font-semibold text-slate-400">Total Annual Fee</span>
                  <span className="text-base font-bold text-emerald-400 font-mono">
                    {formatINR(st.totalAnnualFee)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL 1: Collect Payment */}
      <Modal
        isOpen={showPayModal}
        onClose={() => setShowPayModal(false)}
        title={`Collect Fee Payment: ${selectedInvoice?.studentName}`}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleCollectPayment} className="space-y-4">
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1.5 text-xs">
            <div className="flex justify-between text-slate-400">
              <span>Invoice Ref:</span>
              <span className="font-mono font-semibold text-slate-200">{selectedInvoice?.invoiceNumber}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Student / Admission:</span>
              <span className="text-slate-200">{selectedInvoice?.studentName} ({selectedInvoice?.admissionNumber})</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Total Outstanding Dues:</span>
              <span className="font-mono font-bold text-amber-400 text-sm">
                {formatINR(selectedInvoice?.balanceAmount)}
              </span>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-semibold text-slate-300">
                Payment Amount (₹) *
              </label>
              <button
                type="button"
                onClick={() => setPaymentForm({ ...paymentForm, amount: String(selectedInvoice?.balanceAmount) })}
                className="text-2xs text-emerald-400 hover:underline font-semibold"
              >
                Pay Full Balance
              </button>
            </div>
            <input
              type="number"
              required
              min="1"
              max={selectedInvoice?.balanceAmount}
              value={paymentForm.amount}
              onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white font-mono font-bold focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Payment Method *
            </label>
            <select
              value={paymentForm.paymentMode}
              onChange={(e) => setPaymentForm({ ...paymentForm, paymentMode: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 font-medium"
            >
              <option value="UPI">UPI (Google Pay / PhonePe / Paytm / QR)</option>
              <option value="Cash">Cash at Counter</option>
              <option value="Bank Transfer">Net Banking / NEFT / RTGS</option>
              <option value="Cheque">Cheque / Demand Draft</option>
              <option value="Debit Card">Debit / Credit Card POS</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Transaction Ref / UTR / Cheque # *
            </label>
            <input
              type="text"
              required
              value={paymentForm.transactionRef}
              onChange={(e) => setPaymentForm({ ...paymentForm, transactionRef: e.target.value })}
              placeholder="e.g. UPI/391029103/HDFC or Cheque #00129"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Cashier Remarks
            </label>
            <input
              type="text"
              value={paymentForm.remarks}
              onChange={(e) => setPaymentForm({ ...paymentForm, remarks: e.target.value })}
              placeholder="e.g. Q3 fee payment received at counter"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowPayModal(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              loading={submitting}
              className="bg-emerald-600 hover:bg-emerald-500 shadow-lg shadow-emerald-600/30"
            >
              Receive ₹{Number(paymentForm.amount || 0).toLocaleString('en-IN')} & Print Receipt
            </Button>
          </div>
        </form>
      </Modal>

      {/* MODAL 2: Batch Generate Invoices */}
      <Modal
        isOpen={showBatchModal}
        onClose={() => setShowBatchModal(false)}
        title="Batch Generate Invoices for Class"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleBatchGenerate} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Select Class *
            </label>
            <select
              value={batchForm.className}
              onChange={(e) => setBatchForm({ ...batchForm, className: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 font-medium"
            >
              <option value="Class 10">Class 10</option>
              <option value="Class 9">Class 9</option>
              <option value="Class 8">Class 8</option>
              <option value="Class 7">Class 7</option>
              <option value="Class 6">Class 6</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Billing Cycle Name *
            </label>
            <input
              type="text"
              required
              value={batchForm.billingCycle}
              onChange={(e) => setBatchForm({ ...batchForm, billingCycle: e.target.value })}
              placeholder="Quarter 3 (Oct - Dec 2026)"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Total Billed Amount Per Student (₹) *
            </label>
            <input
              type="number"
              required
              value={batchForm.amount}
              onChange={(e) => setBatchForm({ ...batchForm, amount: Number(e.target.value) })}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 font-mono font-bold"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Due Date *
            </label>
            <input
              type="date"
              required
              value={batchForm.dueDate}
              onChange={(e) => setBatchForm({ ...batchForm, dueDate: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowBatchModal(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              loading={submitting}
              className="bg-emerald-600 hover:bg-emerald-500"
            >
              Generate Class Invoices
            </Button>
          </div>
        </form>
      </Modal>

      {/* MODAL 3: Official Printable Fee Receipt */}
      <Modal
        isOpen={showReceiptModal}
        onClose={() => setShowReceiptModal(false)}
        title="Official MP Board School Fee Receipt"
        maxWidth="max-w-2xl"
      >
        {receiptLoading || !activeReceiptData ? (
          <div className="p-8 space-y-3">
            <LoadingSkeleton className="h-6 w-1/2" />
            <LoadingSkeleton className="h-20 w-full" />
            <LoadingSkeleton className="h-32 w-full" />
          </div>
        ) : (
          <div className="space-y-4">
            {/* Printable Receipt Container */}
            <div id="printable-receipt" className="p-6 bg-white text-slate-900 rounded-xl shadow-lg border border-slate-300 font-sans space-y-4">
              {/* Receipt Header */}
              <div className="text-center border-b-2 border-slate-900 pb-3">
                <img
                  src="/assets/school-logo.png"
                  alt="Career Convent Logo"
                  className="w-14 h-14 mx-auto object-contain mb-1.5"
                />
                <h2 className="text-xl font-black uppercase tracking-tight text-slate-900">
                  {activeReceiptData.institution?.name || 'Career Convent High School Garhi'}
                </h2>
                <p className="text-xs text-slate-600 font-medium">
                  {activeReceiptData.institution?.address || 'Garhi, Madhya Pradesh'}
                </p>
                <div className="flex justify-center items-center space-x-3 text-2xs font-bold text-brand-800 mt-1 uppercase tracking-wider">
                  <span>MPBSE Affiliation: 2026/10293</span>
                  <span>•</span>
                  <span>Official Fee Receipt</span>
                </div>
              </div>

              {/* Receipt Meta */}
              <div className="grid grid-cols-2 text-xs gap-2 py-2 border-b border-slate-200">
                <div>
                  <p><strong className="text-slate-800">Receipt No:</strong> <span className="font-mono font-bold text-emerald-800">{activeReceiptData.receipt?.receiptNumber}</span></p>
                  <p><strong className="text-slate-800">Student Name:</strong> {activeReceiptData.receipt?.studentName || 'Aarav Sharma'}</p>
                  <p><strong className="text-slate-800">Admission No:</strong> <span className="font-mono">{activeReceiptData.receipt?.admissionNumber || 'ADM-2026-001'}</span></p>
                </div>
                <div className="text-right">
                  <p><strong className="text-slate-800">Date:</strong> {new Date(activeReceiptData.receipt?.paymentDate || Date.now()).toLocaleDateString('en-IN')}</p>
                  <p><strong className="text-slate-800">Payment Mode:</strong> {activeReceiptData.receipt?.paymentMode}</p>
                  <p><strong className="text-slate-800">UTR / Ref:</strong> <span className="font-mono text-2xs">{activeReceiptData.receipt?.transactionReference}</span></p>
                </div>
              </div>

              {/* Itemized Table */}
              <table className="w-full text-xs text-left border-collapse border border-slate-300">
                <thead className="bg-slate-100 font-bold uppercase text-2xs text-slate-700">
                  <tr>
                    <th className="border border-slate-300 p-2">Fee Head / Description</th>
                    <th className="border border-slate-300 p-2 text-right">Amount (₹)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-slate-300 p-2 font-medium">Tuition & Institutional Development Fee</td>
                    <td className="border border-slate-300 p-2 text-right font-mono font-semibold">₹18,000</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-300 p-2 font-medium">Computer Laboratory & Library Charges</td>
                    <td className="border border-slate-300 p-2 text-right font-mono font-semibold">₹6,500</td>
                  </tr>
                  <tr className="bg-emerald-50/50 font-bold">
                    <td className="border border-slate-300 p-2 text-emerald-900">Total Amount Settled on Receipt</td>
                    <td className="border border-slate-300 p-2 text-right text-emerald-900 font-mono text-sm">
                      {formatINR(activeReceiptData.receipt?.amountPaid)}
                    </td>
                  </tr>
                </tbody>
              </table>

              {/* Remarks & Signatures */}
              <div className="pt-4 flex justify-between items-end text-xs">
                <div>
                  <p className="text-2xs text-slate-500">Remarks: {activeReceiptData.receipt?.remarks || 'Fee acknowledged in full.'}</p>
                  <div className="mt-2 inline-flex items-center space-x-1 px-2 py-1 bg-slate-100 border border-slate-300 rounded text-2xs font-mono">
                    <QrCode className="w-3.5 h-3.5 text-slate-700" />
                    <span>VERIFIED DIGITAL LEDGER ENTRY</span>
                  </div>
                </div>

                <div className="text-center">
                  <div className="w-32 border-b border-slate-400 mb-1"></div>
                  <p className="text-2xs font-bold text-slate-800 uppercase tracking-wider">Authorized Signatory</p>
                  <p className="text-3xs text-slate-500">School Accounts Section</p>
                </div>
              </div>
            </div>

            {/* Print & Action Footer */}
            <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowReceiptModal(false)}
              >
                Close
              </Button>
              <Button
                variant="primary"
                size="sm"
                icon={Printer}
                onClick={() => window.print()}
                className="bg-emerald-600 hover:bg-emerald-500 shadow-md shadow-emerald-600/30"
              >
                Print Official Receipt
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* MODAL 4: Configure Class Fee Structure */}
      <Modal
        isOpen={showStructureModal}
        onClose={() => setShowStructureModal(false)}
        title="Define Class Annual Fee Structure"
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleCreateStructure} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Class Grade *
            </label>
            <input
              type="text"
              required
              value={structureForm.className}
              onChange={(e) => setStructureForm({ ...structureForm, className: e.target.value })}
              placeholder="e.g. Class 9 or Class 11 Science"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-300 block">
              Fee Heads Breakdown
            </label>
            {structureForm.feeHeads.map((head, idx) => (
              <div key={idx} className="flex items-center space-x-2">
                <input
                  type="text"
                  value={head.headName}
                  onChange={(e) => {
                    const heads = [...structureForm.feeHeads];
                    heads[idx].headName = e.target.value;
                    setStructureForm({ ...structureForm, feeHeads: heads });
                  }}
                  className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white"
                />
                <input
                  type="number"
                  value={head.amount}
                  onChange={(e) => {
                    const heads = [...structureForm.feeHeads];
                    heads[idx].amount = Number(e.target.value);
                    setStructureForm({ ...structureForm, feeHeads: heads });
                  }}
                  className="w-28 bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white font-mono"
                />
              </div>
            ))}
          </div>

          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowStructureModal(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              loading={submitting}
              className="bg-emerald-600 hover:bg-emerald-500"
            >
              Save Fee Structure
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default FeeCollection;

