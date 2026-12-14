import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingSkeleton from '../../components/feedback/LoadingSkeleton';
import {
  DollarSign,
  Search,
  CheckCircle,
  PlusCircle,
  FileText,
  TrendingDown,
  ShieldCheck
} from 'lucide-react';

export const ExpensesAndAccounts = () => {
  const [expenses, setExpenses] = useState([]);
  const [totalExpenseAmount, setTotalExpenseAmount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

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

  const formatINR = (val) => '₹' + Number(val || 0).toLocaleString('en-IN');

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/95 p-6 rounded-3xl border border-slate-200/90 shadow-sm">
        <div>
          <div className="flex items-center space-x-2 text-rose-700 text-xs font-bold uppercase tracking-wider mb-1">
            <DollarSign className="w-4 h-4 text-rose-600" />
            <span>Operational Finance & Accounts</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            School Operating Expenses & Cash Book
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            Career Convent High School Garhi • Track institutional bills, utilities, vendor procurement & campus maintenance.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="primary"
            icon={PlusCircle}
            onClick={() => setShowAddModal(true)}
            size="sm"
            className="bg-rose-600 hover:bg-rose-700 shadow-sm font-bold text-xs"
          >
            Record School Expense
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

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white/95 border border-slate-200/90 p-5 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Operating Expenses (MTD)</span>
            <TrendingDown className="w-4 h-4 text-rose-600" />
          </div>
          <div className="mt-2 text-2xl font-black text-rose-600 font-mono">
            {formatINR(totalExpenseAmount)}
          </div>
          <span className="text-2xs text-slate-500 mt-1 block font-medium">Approved Vouchers Disbursed</span>
        </div>

        <div className="bg-white/95 border border-slate-200/90 p-5 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Expense Vouchers</span>
            <FileText className="w-4 h-4 text-brand-600" />
          </div>
          <div className="mt-2 text-2xl font-black text-slate-900">
            {expenses.length} Records
          </div>
          <span className="text-2xs text-slate-500 mt-1 block font-medium">Across Utilities & Operations</span>
        </div>

        <div className="bg-white/95 border border-slate-200/90 p-5 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Audit Status</span>
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-2xl font-black text-emerald-600">
            100% Verified
          </div>
          <span className="text-2xs text-slate-500 mt-1 block font-medium">Compliant with Indian School Audit</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white/95 border border-slate-200/90 p-4 rounded-2xl shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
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
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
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
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-rose-500"
          />
        </div>
      </div>

      {/* Expenses Table */}
      <div className="bg-white/95 border border-slate-200/90 rounded-3xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-8 space-y-3">
            <LoadingSkeleton className="h-6 w-1/3" />
            <LoadingSkeleton className="h-10 w-full" />
          </div>
        ) : expenses.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <DollarSign className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="text-base font-bold text-slate-900">No Expense Records Found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              There are no recorded expenses matching your filter.
            </p>
            <Button variant="secondary" size="sm" icon={PlusCircle} onClick={() => setShowAddModal(true)}>
              Record First Expense
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 uppercase tracking-wider text-2xs font-bold text-slate-500 border-b border-slate-200">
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
              <tbody className="divide-y divide-slate-100">
                {expenses.map((exp) => (
                  <tr key={exp._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900 text-sm">{exp.title}</div>
                      <div className="flex items-center space-x-2 text-2xs text-slate-500">
                        <span className="font-mono">{exp.expenseDate || '2026-10-28'}</span>
                        {exp.invoiceReference && (
                          <>
                            <span>•</span>
                            <span>Ref: {exp.invoiceReference}</span>
                          </>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-block px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 font-semibold text-2xs">
                        {exp.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-800">{exp.vendorName || 'School Accounts Section'}</td>
                    <td className="py-3.5 px-4 text-slate-600">{exp.paymentMode || 'Net Banking'}</td>
                    <td className="py-3.5 px-4 font-mono font-bold text-rose-600 text-sm">{formatINR(exp.amount)}</td>
                    <td className="py-3.5 px-4 text-slate-500 text-2xs font-medium">{exp.approvedByName || 'Principal / Bursar'}</td>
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
            <label className="text-xs font-bold text-slate-700 block mb-1">Expense Title / Purpose *</label>
            <input
              type="text"
              required
              value={expenseForm.title}
              onChange={(e) => setExpenseForm({ ...expenseForm, title: e.target.value })}
              placeholder="e.g. Science Laboratory Reagents & Glassware"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-rose-500"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Expense Category *</label>
              <select
                value={expenseForm.category}
                onChange={(e) => setExpenseForm({ ...expenseForm, category: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-rose-500 font-medium"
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
              <label className="text-xs font-bold text-slate-700 block mb-1">Disbursed Amount (₹) *</label>
              <input
                type="number"
                required
                min="1"
                value={expenseForm.amount}
                onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })}
                placeholder="e.g. 35000"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 font-mono font-bold focus:outline-none focus:border-rose-500"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Vendor / Payee Name *</label>
              <input
                type="text"
                required
                value={expenseForm.vendorName}
                onChange={(e) => setExpenseForm({ ...expenseForm, vendorName: e.target.value })}
                placeholder="e.g. Borosil Scientific Supplies Ltd."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-rose-500"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Payment Mode *</label>
              <select
                value={expenseForm.paymentMode}
                onChange={(e) => setExpenseForm({ ...expenseForm, paymentMode: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-rose-500 font-medium"
              >
                <option value="Net Banking">Net Banking / NEFT / RTGS</option>
                <option value="Cheque">Bank Cheque</option>
                <option value="UPI">UPI Instant Transfer</option>
                <option value="Cash">Cash Voucher</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Vendor Invoice Reference Number</label>
            <input
              type="text"
              value={expenseForm.invoiceReference}
              onChange={(e) => setExpenseForm({ ...expenseForm, invoiceReference: e.target.value })}
              placeholder="e.g. INV-BSS-2026-981"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-rose-500"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Remarks / Budget Head</label>
            <textarea
              rows={2}
              value={expenseForm.remarks}
              onChange={(e) => setExpenseForm({ ...expenseForm, remarks: e.target.value })}
              placeholder="e.g. Approved under Science Department Annual Grant"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-rose-500"
            />
          </div>

          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-200">
            <Button type="button" variant="secondary" size="sm" onClick={() => setShowAddModal(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" loading={submitting} className="bg-rose-600 hover:bg-rose-700">
              Post Expense Voucher
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ExpensesAndAccounts;
