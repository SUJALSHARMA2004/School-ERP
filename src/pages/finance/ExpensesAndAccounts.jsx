import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingSkeleton from '../../components/feedback/LoadingSkeleton';
import {
  DollarSign,
  Search,
  Filter,
  CheckCircle,
  PlusCircle,
  FileText,
  Building,
  TrendingDown,
  Calendar,
  Layers,
  ArrowDownRight,
  ShieldCheck
} from 'lucide-react';

export const ExpensesAndAccounts = () => {
  const [expenses, setExpenses] = useState([]);
  const [totalExpenseAmount, setTotalExpenseAmount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Modals & form state
  const [showAddModal, setShowAddModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [actionSuccess, setActionSuccess] = useState('');

  const [expenseForm, setExpenseForm] = useState({
    category: 'Campus Utilities',
    title: '',
    amount: '',
    vendorName: '',
    paymentMode: 'Net Banking',
    invoiceReference: '',
    remarks: ''
  });

  const fetchExpenses = async () => {
    try {
      setLoading(true);
      const res = await api.get('/finance/expenses', {
        params: { category: selectedCategory, search }
      });
      if (res.data.success) {
        setExpenses(res.data.data);
        setTotalExpenseAmount(res.data.totalExpenseAmount || 0);
      }
    } catch (err) {
      console.error('Error fetching expenses:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, [selectedCategory, search]);

  const handleRecordExpense = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const res = await api.post('/finance/expenses', {
        ...expenseForm,
        amount: Number(expenseForm.amount)
      });
      if (res.data.success) {
        setActionSuccess(res.data.message);
        setShowAddModal(false);
        setExpenseForm({
          category: 'Campus Utilities',
          title: '',
          amount: '',
          vendorName: '',
          paymentMode: 'Net Banking',
          invoiceReference: '',
          remarks: ''
        });
        fetchExpenses();
        setTimeout(() => setActionSuccess(''), 4000);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error recording expense');
    } finally {
      setSubmitting(false);
    }
  };

  const formatINR = (val) => {
    return '₹' + Number(val || 0).toLocaleString('en-IN');
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-rose-950/40 to-slate-900 p-6 rounded-2xl border border-rose-900/30 shadow-xl">
        <div>
          <div className="flex items-center space-x-2 text-rose-400 text-xs font-semibold uppercase tracking-wider mb-1">
            <DollarSign className="w-4 h-4" />
            <span>Operational Finance & Accounts</span>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            School Operating Expenses & Cash Book
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            Track institutional bills, utilities, vendor procurement, lab maintenance, and campus operating overheads.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="primary"
            icon={PlusCircle}
            onClick={() => setShowAddModal(true)}
            className="bg-rose-600 hover:bg-rose-500 shadow-lg shadow-rose-600/20"
          >
            Record School Expense
          </Button>
        </div>
      </div>

      {/* Notification */}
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
            <span className="text-xs font-medium text-slate-400">Total Operating Expenses (MTD)</span>
            <TrendingDown className="w-4 h-4 text-rose-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-rose-400 font-mono">
            {formatINR(totalExpenseAmount)}
          </div>
          <span className="text-2xs text-slate-400 mt-1 block">Approved Vouchers Disbursed</span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Total Expense Vouchers</span>
            <FileText className="w-4 h-4 text-blue-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-white">
            {expenses.length} Records
          </div>
          <span className="text-2xs text-slate-400 mt-1 block">Across Utilities & Operations</span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Audit Status</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-emerald-400">
            100% Verified
          </div>
          <span className="text-2xs text-slate-400 mt-1 block">Compliant with Indian School Audit</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          {[
            'All',
            'Campus Utilities',
            'Infrastructure',
            'Lab & Stationery',
            'Fleet & Fuel',
            'Events & Sports',
            'Staff Welfare'
          ].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-rose-600 text-white shadow-sm shadow-rose-500/20'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search expense, vendor, voucher..."
            className="w-full bg-slate-950 border border-slate-700/80 rounded-lg pl-9 pr-4 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-rose-500"
          />
        </div>
      </div>

      {/* Expenses Table */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-8 space-y-3">
            <LoadingSkeleton className="h-6 w-1/3" />
            <LoadingSkeleton className="h-10 w-full" />
            <LoadingSkeleton className="h-10 w-full" />
          </div>
        ) : expenses.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <DollarSign className="w-12 h-12 text-slate-600 mx-auto" />
            <h3 className="text-base font-semibold text-white">No Expense Records Found</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              There are no recorded expenses matching your filter. Click 'Record School Expense' to log a payment voucher.
            </p>
            <Button
              variant="outline"
              size="sm"
              icon={PlusCircle}
              onClick={() => setShowAddModal(true)}
            >
              Record First Expense
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-850/80 uppercase tracking-wider text-2xs font-semibold text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-3.5 px-4">Date & Expense Title</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Vendor / Payee</th>
                  <th className="py-3.5 px-4">Payment Method</th>
                  <th className="py-3.5 px-4">Disbursed Amount</th>
                  <th className="py-3.5 px-4">Approved By</th>
                  <th className="py-3.5 px-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {expenses.map((exp) => (
                  <tr key={exp._id} className="hover:bg-slate-800/40 transition-colors">
                    {/* Date & Title */}
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-white text-sm">{exp.title}</div>
                      <div className="flex items-center space-x-2 text-2xs text-slate-400">
                        <span className="font-mono">{exp.expenseDate || '2026-10-28'}</span>
                        {exp.invoiceReference && (
                          <>
                            <span>•</span>
                            <span>Ref: {exp.invoiceReference}</span>
                          </>
                        )}
                      </div>
                    </td>

                    {/* Category */}
                    <td className="py-3.5 px-4">
                      <span className="inline-block px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 font-medium text-2xs">
                        {exp.category}
                      </span>
                    </td>

                    {/* Vendor */}
                    <td className="py-3.5 px-4 font-medium text-slate-200">
                      {exp.vendorName || 'School Accounts Section'}
                    </td>

                    {/* Payment Mode */}
                    <td className="py-3.5 px-4 text-slate-300">
                      {exp.paymentMode || 'Net Banking'}
                    </td>

                    {/* Amount */}
                    <td className="py-3.5 px-4 font-mono font-bold text-rose-400 text-sm">
                      {formatINR(exp.amount)}
                    </td>

                    {/* Approver */}
                    <td className="py-3.5 px-4 text-slate-400 text-2xs">
                      {exp.approvedByName || 'Principal / Bursar'}
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-4 text-right">
                      <Badge variant="emerald" dot>Approved</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL: Record School Expense */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Record School Operating Expense Voucher"
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleRecordExpense} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Expense Title / Purpose *
            </label>
            <input
              type="text"
              required
              value={expenseForm.title}
              onChange={(e) => setExpenseForm({ ...expenseForm, title: e.target.value })}
              placeholder="e.g. Science Laboratory Reagents & Glassware"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-500"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Expense Category *
              </label>
              <select
                value={expenseForm.category}
                onChange={(e) => setExpenseForm({ ...expenseForm, category: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-500 font-medium"
              >
                <option value="Campus Utilities">Campus Utilities (Electricity/Water/Net)</option>
                <option value="Infrastructure">Infrastructure & Civil Maintenance</option>
                <option value="Lab & Stationery">Lab, Library & Stationery</option>
                <option value="Fleet & Fuel">Fleet, Fuel & Bus Maintenance</option>
                <option value="Events & Sports">Annual Sports & Cultural Events</option>
                <option value="Staff Welfare">Staff Welfare & Training</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Disbursed Amount (₹) *
              </label>
              <input
                type="number"
                required
                min="1"
                value={expenseForm.amount}
                onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })}
                placeholder="e.g. 35000"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white font-mono font-bold focus:outline-none focus:border-rose-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Vendor / Payee Name *
              </label>
              <input
                type="text"
                required
                value={expenseForm.vendorName}
                onChange={(e) => setExpenseForm({ ...expenseForm, vendorName: e.target.value })}
                placeholder="e.g. Borosil Scientific Supplies Ltd."
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Payment Mode *
              </label>
              <select
                value={expenseForm.paymentMode}
                onChange={(e) => setExpenseForm({ ...expenseForm, paymentMode: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-500 font-medium"
              >
                <option value="Net Banking">Net Banking / NEFT / RTGS</option>
                <option value="Cheque">Bank Cheque</option>
                <option value="UPI">UPI Instant Transfer</option>
                <option value="Cash">Cash Voucher</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Vendor Invoice Reference Number
            </label>
            <input
              type="text"
              value={expenseForm.invoiceReference}
              onChange={(e) => setExpenseForm({ ...expenseForm, invoiceReference: e.target.value })}
              placeholder="e.g. INV-BSS-2026-981"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-500"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Remarks / Budget Head
            </label>
            <textarea
              rows={2}
              value={expenseForm.remarks}
              onChange={(e) => setExpenseForm({ ...expenseForm, remarks: e.target.value })}
              placeholder="e.g. Approved under Science Department Annual Grant"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-500"
            />
          </div>

          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowAddModal(false)}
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
              Post Expense Voucher
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ExpensesAndAccounts;

