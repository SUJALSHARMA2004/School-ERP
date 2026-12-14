import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingSkeleton from '../../components/feedback/LoadingSkeleton';
import {
  Briefcase,
  Search,
  CheckCircle,
  Clock,
  Printer,
  DollarSign,
  TrendingUp,
  FileText,
  ShieldCheck,
  QrCode,
  Sparkles
} from 'lucide-react';

export const PayrollManagement = () => {
  const [month, setMonth] = useState('October');
  const [year, setYear] = useState(2026);
  const [payrollRecords, setPayrollRecords] = useState([]);
  const [summary, setSummary] = useState({
    totalGross: 0,
    totalDeductions: 0,
    totalNet: 0,
    totalPf: 0
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [showPayslipModal, setShowPayslipModal] = useState(false);
  const [selectedPayslipData, setSelectedPayslipData] = useState(null);
  const [payslipLoading, setPayslipLoading] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [actionSuccess, setActionSuccess] = useState('');
  const [workingDays, setWorkingDays] = useState(26);

  const fetchPayroll = async () => {
    try {
      setLoading(true);
      const res = await api.get('/hr/records', { params: { month, year } });
      if (res.data.success) {
        setPayrollRecords(res.data.data);
        if (res.data.summary) setSummary(res.data.summary);
      }
    } catch (err) {
      console.error('Error fetching payroll records:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayroll();
  }, [month, year]);

  const handleGeneratePayroll = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const res = await api.post('/hr/generate', {
        month,
        year: Number(year),
        workingDays: Number(workingDays)
      });
      if (res.data.success) {
        setActionSuccess(res.data.message);
        setShowGenerateModal(false);
        fetchPayroll();
        setTimeout(() => setActionSuccess(''), 5000);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error generating payroll');
    } finally {
      setSubmitting(false);
    }
  };

  const fetchAndShowPayslip = async (id) => {
    try {
      setPayslipLoading(true);
      setShowPayslipModal(true);
      const res = await api.get(`/hr/payslip/${id}`);
      if (res.data.success) {
        setSelectedPayslipData(res.data.data);
      }
    } catch (err) {
      alert('Error fetching official payslip');
      setShowPayslipModal(false);
    } finally {
      setPayslipLoading(false);
    }
  };

  const formatINR = (val) => '₹' + Number(val || 0).toLocaleString('en-IN');

  const filteredRecords = payrollRecords.filter((r) =>
    r.employeeName?.toLowerCase().includes(search.toLowerCase()) ||
    r.employeeCode?.toLowerCase().includes(search.toLowerCase()) ||
    r.designation?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/95 p-6 rounded-3xl border border-slate-200/90 shadow-sm">
        <div>
          <div className="flex items-center space-x-2 text-brand-700 text-xs font-bold uppercase tracking-wider mb-1">
            <Briefcase className="w-4 h-4 text-brand-600" />
            <span>Human Resources & Statutory Payroll</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Staff Payroll & Statutory Deductions
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            Career Convent High School Garhi • 12% EPF, ESI, TDS calculations, NEFT bank disbursement & printable payslips.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center space-x-2 bg-slate-50 p-1 rounded-xl border border-slate-200">
            <select
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="bg-transparent text-xs font-bold text-slate-800 px-2 py-1 focus:outline-none"
            >
              {['January','February','March','April','May','June','July','August','September','October','November','December'].map(m => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
            <select
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="bg-transparent text-xs font-bold text-slate-800 px-2 py-1 focus:outline-none"
            >
              <option value={2026}>2026</option>
              <option value={2027}>2027</option>
            </select>
          </div>

          <Button
            variant="primary"
            icon={Sparkles}
            onClick={() => setShowGenerateModal(true)}
            size="sm"
            className="shadow-sm font-bold text-xs"
          >
            Run Monthly Payroll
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

      {/* Payroll KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white/95 border border-slate-200/90 p-5 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Gross Salary</span>
            <DollarSign className="w-4 h-4 text-brand-600" />
          </div>
          <div className="mt-2 text-2xl font-black text-slate-900 font-mono">
            {formatINR(summary.totalGross)}
          </div>
          <span className="text-2xs text-slate-500 mt-1 block font-medium">Basic + HRA + DA + Allowances</span>
        </div>

        <div className="bg-white/95 border border-slate-200/90 p-5 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Statutory PF (12%)</span>
            <ShieldCheck className="w-4 h-4 text-purple-600" />
          </div>
          <div className="mt-2 text-2xl font-black text-purple-700 font-mono">
            {formatINR(summary.totalPf)}
          </div>
          <span className="text-2xs text-slate-500 mt-1 block font-medium">EPF Department Remittance</span>
        </div>

        <div className="bg-white/95 border border-slate-200/90 p-5 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Deductions</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <div className="mt-2 text-2xl font-black text-amber-600 font-mono">
            {formatINR(summary.totalDeductions)}
          </div>
          <span className="text-2xs text-slate-500 mt-1 block font-medium">PF + ESI + TDS Recovered</span>
        </div>

        <div className="bg-brand-50/60 border border-brand-200 p-5 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-brand-800 uppercase tracking-wider">Net Disbursed</span>
            <TrendingUp className="w-4 h-4 text-brand-600" />
          </div>
          <div className="mt-2 text-2xl font-black text-emerald-700 font-mono">
            {formatINR(summary.totalNet)}
          </div>
          <span className="text-2xs text-brand-700 mt-1 block font-semibold">{payrollRecords.length} Staff Bank Credits (NEFT)</span>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white/95 border border-slate-200/90 p-4 rounded-2xl shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-xs text-slate-600 font-medium">
          Showing Payroll Register for <strong className="text-slate-900">{month} {year}</strong> ({filteredRecords.length} staff members)
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search employee name, code..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-brand-600"
          />
        </div>
      </div>

      {/* Payroll Register Table */}
      <div className="bg-white/95 border border-slate-200/90 rounded-3xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-8 space-y-3">
            <LoadingSkeleton className="h-6 w-1/3" />
            <LoadingSkeleton className="h-10 w-full" />
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <Briefcase className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="text-base font-bold text-slate-900">No Payroll Generated for {month} {year}</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Click 'Run Monthly Payroll' to calculate gross salaries, statutory PF/ESI/TDS deductions & payslips.
            </p>
            <Button variant="secondary" size="sm" icon={Sparkles} onClick={() => setShowGenerateModal(true)}>
              Run {month} Payroll
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 uppercase tracking-wider text-2xs font-bold text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-3.5 px-4">Employee & Designation</th>
                  <th className="py-3.5 px-4">Basic Pay</th>
                  <th className="py-3.5 px-4">Gross Salary</th>
                  <th className="py-3.5 px-4">PF (12%)</th>
                  <th className="py-3.5 px-4">Total Deductions</th>
                  <th className="py-3.5 px-4">Net Disbursed</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Payslip</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRecords.map((rec) => (
                  <tr key={rec._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900 text-sm">{rec.employeeName}</div>
                      <div className="flex items-center space-x-2 text-2xs text-slate-500">
                        <span className="font-mono font-bold text-brand-700">{rec.employeeCode}</span>
                        <span>•</span>
                        <span>{rec.designation}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-700">{formatINR(rec.basicSalary)}</td>
                    <td className="py-3.5 px-4 font-mono font-semibold text-slate-900">{formatINR(rec.grossSalary)}</td>
                    <td className="py-3.5 px-4 font-mono font-bold text-purple-700">{formatINR(rec.pfDeduction)}</td>
                    <td className="py-3.5 px-4 font-mono font-semibold text-amber-600">{formatINR(rec.totalDeductions)}</td>
                    <td className="py-3.5 px-4 font-mono font-black text-emerald-700 text-sm">{formatINR(rec.netSalary)}</td>
                    <td className="py-3.5 px-4">
                      <Badge variant="emerald" dot>Disbursed</Badge>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => fetchAndShowPayslip(rec._id)}
                        className="px-2.5 py-1.5 text-xs font-bold rounded-xl bg-slate-100 text-slate-700 hover:bg-brand-600 hover:text-white transition-colors inline-flex items-center space-x-1"
                      >
                        <FileText className="w-3 h-3" />
                        <span>View Payslip</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL 1: Run Monthly Payroll Confirmation */}
      <Modal
        isOpen={showGenerateModal}
        onClose={() => setShowGenerateModal(false)}
        title={`Execute Monthly Staff Payroll: ${month} ${year}`}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleGeneratePayroll} className="space-y-4">
          <div className="p-3 bg-brand-50 border border-brand-200 rounded-xl space-y-1.5 text-xs text-slate-700">
            <p className="font-bold text-brand-900">Statutory Payroll Automation</p>
            <p>
              Calculates 12% EPF on basic pay, standard HRA (40%), DA (20%), ESI (0.75%), and TDS. Automatically generates institutional salary slips.
            </p>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Active Working Days in Month *</label>
            <input
              type="number"
              required
              min="20"
              max="31"
              value={workingDays}
              onChange={(e) => setWorkingDays(Number(e.target.value))}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-brand-600 font-mono font-bold"
            />
          </div>

          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-200">
            <Button type="button" variant="secondary" size="sm" onClick={() => setShowGenerateModal(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" loading={submitting}>
              Calculate & Disburse Payroll
            </Button>
          </div>
        </form>
      </Modal>

      {/* MODAL 2: Official Printable Payslip */}
      <Modal
        isOpen={showPayslipModal}
        onClose={() => setShowPayslipModal(false)}
        title="Institutional Salary Payslip"
        maxWidth="max-w-2xl"
      >
        {payslipLoading || !selectedPayslipData ? (
          <div className="p-8 space-y-3">
            <LoadingSkeleton className="h-6 w-1/2" />
            <LoadingSkeleton className="h-20 w-full" />
          </div>
        ) : (
          <div className="space-y-4">
            <div id="printable-payslip" className="p-6 bg-white text-slate-900 rounded-xl shadow-sm border border-slate-300 font-sans space-y-4">
              <div className="text-center border-b-2 border-slate-900 pb-3">
                <img
                  src="/assets/school-logo.png"
                  alt="Career Convent Logo"
                  className="w-14 h-14 mx-auto object-contain mb-1.5"
                />
                <h2 className="text-xl font-black uppercase tracking-tight text-slate-900">
                  {selectedPayslipData.institution?.name || 'Career Convent High School Garhi'}
                </h2>
                <p className="text-xs text-slate-600 font-medium">
                  {selectedPayslipData.institution?.address || 'Garhi, Madhya Pradesh • MP Board Recognized'}
                </p>
                <div className="inline-block mt-1 px-3 py-0.5 bg-brand-800 text-white rounded text-2xs font-bold uppercase tracking-wider">
                  Staff Payslip for {selectedPayslipData.payslip?.month} {selectedPayslipData.payslip?.year}
                </div>
              </div>

              <div className="grid grid-cols-2 text-xs gap-y-1.5 gap-x-4 py-2 border-b border-slate-200">
                <div>
                  <p><strong className="text-slate-800">Employee Code:</strong> <span className="font-mono font-bold text-indigo-900">{selectedPayslipData.payslip?.employeeCode}</span></p>
                  <p><strong className="text-slate-800">Employee Name:</strong> {selectedPayslipData.payslip?.employeeName}</p>
                  <p><strong className="text-slate-800">Designation:</strong> {selectedPayslipData.payslip?.designation}</p>
                  <p><strong className="text-slate-800">Department:</strong> {selectedPayslipData.payslip?.department}</p>
                </div>
                <div>
                  <p><strong className="text-slate-800">Bank Name:</strong> {selectedPayslipData.employeeBank?.bankName}</p>
                  <p><strong className="text-slate-800">A/C Number:</strong> <span className="font-mono">{selectedPayslipData.employeeBank?.accountNumber}</span></p>
                  <p><strong className="text-slate-800">IFSC Code:</strong> <span className="font-mono">{selectedPayslipData.employeeBank?.ifscCode}</span></p>
                  <p><strong className="text-slate-800">PAN / PF (UAN):</strong> <span className="font-mono">{selectedPayslipData.employeeBank?.panNumber}</span></p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <table className="w-full text-xs text-left border border-slate-300">
                  <thead className="bg-slate-100 font-bold uppercase text-2xs text-slate-700">
                    <tr>
                      <th className="p-2 border-b border-slate-300">Earnings Heads</th>
                      <th className="p-2 border-b border-slate-300 text-right">Amount (₹)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 font-medium">
                    <tr><td className="p-2">Basic Salary</td><td className="p-2 text-right font-mono">{formatINR(selectedPayslipData.payslip?.basicSalary)}</td></tr>
                    <tr><td className="p-2">House Rent Allowance (HRA 40%)</td><td className="p-2 text-right font-mono">{formatINR(selectedPayslipData.payslip?.hra)}</td></tr>
                    <tr><td className="p-2">Dearness Allowance (DA 20%)</td><td className="p-2 text-right font-mono">{formatINR(selectedPayslipData.payslip?.da)}</td></tr>
                    <tr><td className="p-2">Special Allowance</td><td className="p-2 text-right font-mono">{formatINR(selectedPayslipData.payslip?.allowances)}</td></tr>
                    <tr className="bg-slate-50 font-bold">
                      <td className="p-2">Total Gross Earnings</td>
                      <td className="p-2 text-right font-mono text-indigo-900">{formatINR(selectedPayslipData.payslip?.grossSalary)}</td>
                    </tr>
                  </tbody>
                </table>

                <table className="w-full text-xs text-left border border-slate-300">
                  <thead className="bg-slate-100 font-bold uppercase text-2xs text-slate-700">
                    <tr>
                      <th className="p-2 border-b border-slate-300">Deductions Heads</th>
                      <th className="p-2 border-b border-slate-300 text-right">Amount (₹)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 font-medium">
                    <tr><td className="p-2">Provident Fund (EPF 12%)</td><td className="p-2 text-right font-mono text-purple-900">{formatINR(selectedPayslipData.payslip?.pfDeduction)}</td></tr>
                    <tr><td className="p-2">Employee State Insurance (ESI)</td><td className="p-2 text-right font-mono">{formatINR(selectedPayslipData.payslip?.esiDeduction)}</td></tr>
                    <tr><td className="p-2">Tax Deducted at Source (TDS)</td><td className="p-2 text-right font-mono">{formatINR(selectedPayslipData.payslip?.tdsDeduction)}</td></tr>
                    <tr><td className="p-2">Professional Tax</td><td className="p-2 text-right font-mono">₹0</td></tr>
                    <tr className="bg-slate-50 font-bold">
                      <td className="p-2">Total Deductions</td>
                      <td className="p-2 text-right font-mono text-rose-800">{formatINR(selectedPayslipData.payslip?.totalDeductions)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-lg flex justify-between items-center text-xs">
                <div>
                  <p className="font-bold text-emerald-950 uppercase tracking-wide">Net Salary Disbursed (Take Home)</p>
                  <p className="text-3xs text-emerald-800">Directly transferred to bank via NEFT CMS</p>
                </div>
                <div className="text-xl font-black font-mono text-emerald-900">
                  {formatINR(selectedPayslipData.payslip?.netSalary)}
                </div>
              </div>

              <div className="pt-4 flex justify-between items-end text-xs">
                <div>
                  <p className="text-2xs text-slate-500 font-mono">Payslip Ref: {selectedPayslipData.payslip?.payslipNumber}</p>
                  <div className="mt-1 inline-flex items-center space-x-1 px-2 py-0.5 bg-slate-100 border border-slate-300 rounded text-3xs font-mono">
                    <QrCode className="w-3 h-3 text-slate-700" />
                    <span>SYSTEM GENERATED AUTHENTICATED PAYSLIP</span>
                  </div>
                </div>
                <div className="text-center">
                  <div className="w-32 border-b border-slate-400 mb-1"></div>
                  <p className="text-2xs font-bold text-slate-800 uppercase tracking-wider">Bursar / HR Officer</p>
                  <p className="text-3xs text-slate-500">Official Seal Affixed</p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-200">
              <Button variant="secondary" size="sm" onClick={() => setShowPayslipModal(false)}>
                Close
              </Button>
              <Button variant="primary" size="sm" icon={Printer} onClick={() => window.print()}>
                Print Salary Payslip
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default PayrollManagement;
