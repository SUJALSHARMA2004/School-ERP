import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingSkeleton from '../../components/feedback/LoadingSkeleton';
import {
  Briefcase,
  Users,
  Search,
  Filter,
  CheckCircle,
  Clock,
  Printer,
  Download,
  DollarSign,
  TrendingUp,
  FileText,
  Building,
  Calendar,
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

  // Modals
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [showPayslipModal, setShowPayslipModal] = useState(false);
  const [selectedPayslipData, setSelectedPayslipData] = useState(null);
  const [payslipLoading, setPayslipLoading] = useState(false);

  // Form states
  const [submitting, setSubmitting] = useState(false);
  const [actionSuccess, setActionSuccess] = useState('');
  const [workingDays, setWorkingDays] = useState(26);

  const fetchPayroll = async () => {
    try {
      setLoading(true);
      const res = await api.get('/hr/records', {
        params: { month, year }
      });
      if (res.data.success) {
        setPayrollRecords(res.data.data);
        if (res.data.summary) {
          setSummary(res.data.summary);
        }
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

  const formatINR = (val) => {
    return '₹' + Number(val || 0).toLocaleString('en-IN');
  };

  const filteredRecords = payrollRecords.filter((r) =>
    r.employeeName?.toLowerCase().includes(search.toLowerCase()) ||
    r.employeeCode?.toLowerCase().includes(search.toLowerCase()) ||
    r.designation?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-indigo-950/70 via-slate-900 to-purple-950/50 p-6 rounded-2xl border border-indigo-800/40 shadow-xl">
        <div>
          <div className="flex items-center space-x-2 text-indigo-400 text-xs font-semibold uppercase tracking-wider mb-1">
            <Briefcase className="w-4 h-4" />
            <span>Human Resources & Statutory Payroll</span>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Staff Payroll & Statutory Deductions
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            Compliant with Indian statutory standards (12% EPF, ESI, TDS), salary structuring, direct bank disbursement, and printable official payslips.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Month / Year Selectors */}
          <div className="flex items-center space-x-2 bg-slate-950/80 p-1 rounded-xl border border-slate-700/80">
            <select
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="bg-transparent text-xs font-semibold text-white px-2 py-1 focus:outline-none"
            >
              <option value="January">January</option>
              <option value="February">February</option>
              <option value="March">March</option>
              <option value="April">April</option>
              <option value="May">May</option>
              <option value="June">June</option>
              <option value="July">July</option>
              <option value="August">August</option>
              <option value="September">September</option>
              <option value="October">October</option>
              <option value="November">November</option>
              <option value="December">December</option>
            </select>
            <select
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="bg-transparent text-xs font-semibold text-white px-2 py-1 focus:outline-none"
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
            className="bg-indigo-600 hover:bg-indigo-500 shadow-lg shadow-indigo-600/30"
          >
            Run Monthly Payroll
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

      {/* Payroll KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Total Gross Salary</span>
            <DollarSign className="w-4 h-4 text-blue-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-white font-mono">
            {formatINR(summary.totalGross)}
          </div>
          <span className="text-2xs text-slate-400 mt-1 block">Basic + HRA + DA + Allowances</span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Statutory PF (12%)</span>
            <ShieldCheck className="w-4 h-4 text-purple-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-purple-400 font-mono">
            {formatINR(summary.totalPf)}
          </div>
          <span className="text-2xs text-slate-400 mt-1 block">EPF Department Remittance</span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Total Statutory Deductions</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-amber-400 font-mono">
            {formatINR(summary.totalDeductions)}
          </div>
          <span className="text-2xs text-slate-400 mt-1 block">PF + ESI + TDS Recovered</span>
        </div>

        <div className="bg-gradient-to-br from-indigo-950/60 to-slate-900 border border-indigo-800/40 p-4 rounded-xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-indigo-300">Net Disbursed to Bank</span>
            <TrendingUp className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-emerald-400 font-mono">
            {formatINR(summary.totalNet)}
          </div>
          <span className="text-2xs text-slate-400 mt-1 block">{payrollRecords.length} Staff Bank Credits (NEFT)</span>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl flex items-center justify-between gap-4">
        <div className="text-xs text-slate-300 font-medium">
          Showing Payroll Register for <strong className="text-white">{month} {year}</strong> ({filteredRecords.length} staff members)
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search employee name, code..."
            className="w-full bg-slate-950 border border-slate-700/80 rounded-lg pl-9 pr-4 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Payroll Register Table */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-8 space-y-3">
            <LoadingSkeleton className="h-6 w-1/3" />
            <LoadingSkeleton className="h-10 w-full" />
            <LoadingSkeleton className="h-10 w-full" />
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <Briefcase className="w-12 h-12 text-slate-600 mx-auto" />
            <h3 className="text-base font-semibold text-white">No Payroll Generated for {month} {year}</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Click 'Run Monthly Payroll' to calculate gross salaries, statutory PF/ESI/TDS deductions, and generate official payslips.
            </p>
            <Button
              variant="outline"
              size="sm"
              icon={Sparkles}
              onClick={() => setShowGenerateModal(true)}
            >
              Run {month} Payroll
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-850/80 uppercase tracking-wider text-2xs font-semibold text-slate-400 border-b border-slate-800">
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
              <tbody className="divide-y divide-slate-800/80">
                {filteredRecords.map((rec) => (
                  <tr key={rec._id} className="hover:bg-slate-800/40 transition-colors">
                    {/* Employee & Code */}
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-white text-sm">{rec.employeeName}</div>
                      <div className="flex items-center space-x-2 text-2xs text-slate-400">
                        <span className="font-mono text-indigo-400">{rec.employeeCode}</span>
                        <span>•</span>
                        <span>{rec.designation}</span>
                      </div>
                    </td>

                    {/* Basic */}
                    <td className="py-3.5 px-4 font-mono text-slate-300">
                      {formatINR(rec.basicSalary)}
                    </td>

                    {/* Gross */}
                    <td className="py-3.5 px-4 font-mono font-medium text-white">
                      {formatINR(rec.grossSalary)}
                    </td>

                    {/* PF 12% */}
                    <td className="py-3.5 px-4 font-mono font-semibold text-purple-400">
                      {formatINR(rec.pfDeduction)}
                    </td>

                    {/* Total Deductions */}
                    <td className="py-3.5 px-4 font-mono text-amber-400">
                      {formatINR(rec.totalDeductions)}
                    </td>

                    {/* Net Disbursed */}
                    <td className="py-3.5 px-4 font-mono font-bold text-emerald-400 text-sm">
                      {formatINR(rec.netSalary)}
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-4">
                      <Badge variant="emerald" dot>Disbursed</Badge>
                    </td>

                    {/* Action */}
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => fetchAndShowPayslip(rec._id)}
                        className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700 hover:text-white transition-colors inline-flex items-center space-x-1"
                      >
                        <FileText className="w-3 h-3 text-indigo-400" />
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
          <div className="p-3 bg-indigo-950/40 border border-indigo-800/40 rounded-xl space-y-1.5 text-xs text-slate-300">
            <p className="font-semibold text-indigo-300">Statutory Payroll Automation</p>
            <p>
              Calculates 12% EPF on basic pay, standard HRA (40%), DA (20%), ESI (0.75%), and TDS. Automatically generates institutional salary slips with unique identifiers.
            </p>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Active Working Days in Month *
            </label>
            <input
              type="number"
              required
              min="20"
              max="31"
              value={workingDays}
              onChange={(e) => setWorkingDays(Number(e.target.value))}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono font-bold"
            />
          </div>

          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowGenerateModal(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              loading={submitting}
              className="bg-indigo-600 hover:bg-indigo-500"
            >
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
            <LoadingSkeleton className="h-32 w-full" />
          </div>
        ) : (
          <div className="space-y-4">
            {/* Printable Payslip Card */}
            <div id="printable-payslip" className="p-6 bg-white text-slate-900 rounded-xl shadow-lg border border-slate-300 font-sans space-y-4">
              {/* Header */}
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

              {/* Employee Meta Box */}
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

              {/* Earnings vs Deductions Table */}
              <div className="grid grid-cols-2 gap-4">
                {/* Earnings */}
                <table className="w-full text-xs text-left border border-slate-300">
                  <thead className="bg-slate-100 font-bold uppercase text-2xs text-slate-700">
                    <tr>
                      <th className="p-2 border-b border-slate-300">Earnings Heads</th>
                      <th className="p-2 border-b border-slate-300 text-right">Amount (₹)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 font-medium">
                    <tr>
                      <td className="p-2">Basic Salary</td>
                      <td className="p-2 text-right font-mono">{formatINR(selectedPayslipData.payslip?.basicSalary)}</td>
                    </tr>
                    <tr>
                      <td className="p-2">House Rent Allowance (HRA 40%)</td>
                      <td className="p-2 text-right font-mono">{formatINR(selectedPayslipData.payslip?.hra)}</td>
                    </tr>
                    <tr>
                      <td className="p-2">Dearness Allowance (DA 20%)</td>
                      <td className="p-2 text-right font-mono">{formatINR(selectedPayslipData.payslip?.da)}</td>
                    </tr>
                    <tr>
                      <td className="p-2">Special & Conveyance Allowance</td>
                      <td className="p-2 text-right font-mono">{formatINR(selectedPayslipData.payslip?.allowances)}</td>
                    </tr>
                    <tr className="bg-slate-50 font-bold">
                      <td className="p-2">Total Gross Earnings</td>
                      <td className="p-2 text-right font-mono text-indigo-900">{formatINR(selectedPayslipData.payslip?.grossSalary)}</td>
                    </tr>
                  </tbody>
                </table>

                {/* Deductions */}
                <table className="w-full text-xs text-left border border-slate-300">
                  <thead className="bg-slate-100 font-bold uppercase text-2xs text-slate-700">
                    <tr>
                      <th className="p-2 border-b border-slate-300">Deductions Heads</th>
                      <th className="p-2 border-b border-slate-300 text-right">Amount (₹)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 font-medium">
                    <tr>
                      <td className="p-2">Provident Fund (EPF 12%)</td>
                      <td className="p-2 text-right font-mono text-purple-900">{formatINR(selectedPayslipData.payslip?.pfDeduction)}</td>
                    </tr>
                    <tr>
                      <td className="p-2">Employee State Insurance (ESI)</td>
                      <td className="p-2 text-right font-mono">{formatINR(selectedPayslipData.payslip?.esiDeduction)}</td>
                    </tr>
                    <tr>
                      <td className="p-2">Tax Deducted at Source (TDS)</td>
                      <td className="p-2 text-right font-mono">{formatINR(selectedPayslipData.payslip?.tdsDeduction)}</td>
                    </tr>
                    <tr>
                      <td className="p-2">Professional Tax</td>
                      <td className="p-2 text-right font-mono">₹0</td>
                    </tr>
                    <tr className="bg-slate-50 font-bold">
                      <td className="p-2">Total Deductions</td>
                      <td className="p-2 text-right font-mono text-rose-800">{formatINR(selectedPayslipData.payslip?.totalDeductions)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Net Disbursed Row */}
              <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-lg flex justify-between items-center text-xs">
                <div>
                  <p className="font-bold text-emerald-950 uppercase tracking-wide">Net Salary Disbursed (Take Home)</p>
                  <p className="text-3xs text-emerald-800">Directly transferred to bank via NEFT CMS</p>
                </div>
                <div className="text-xl font-black font-mono text-emerald-900">
                  {formatINR(selectedPayslipData.payslip?.netSalary)}
                </div>
              </div>

              {/* Signature & Seal */}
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

            {/* Print & Action Footer */}
            <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowPayslipModal(false)}
              >
                Close
              </Button>
              <Button
                variant="primary"
                size="sm"
                icon={Printer}
                onClick={() => window.print()}
                className="bg-indigo-600 hover:bg-indigo-500 shadow-md shadow-indigo-600/30"
              >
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

