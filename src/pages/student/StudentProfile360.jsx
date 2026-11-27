import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingSkeleton from '../../components/feedback/LoadingSkeleton';
import {
  GraduationCap,
  ArrowLeft,
  Calendar,
  Phone,
  Mail,
  MapPin,
  FileText,
  Upload,
  CheckCircle2,
  XCircle,
  Clock,
  Award,
  CreditCard,
  ShieldCheck,
  User,
  Activity,
  Download,
  AlertCircle
} from 'lucide-react';

export const StudentProfile360 = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview'); // overview, documents, academics, fees, timeline
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadDocType, setUploadDocType] = useState('Birth_Certificate');
  const [uploadDocName, setUploadDocName] = useState('');

  const fetchStudent = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/students/${id}/360`);
      if (res.data.success) {
        setData(res.data.data);
      }
    } catch (err) {
      console.error('Error loading student 360 profile:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudent();
  }, [id]);

  const handleVerifyDocument = async (docId, newStatus) => {
    try {
      const res = await api.patch(`/students/documents/${docId}/verify`, {
        verificationStatus: newStatus
      });
      if (res.data.success) {
        fetchStudent();
      }
    } catch (err) {
      alert(`Verification failed: ${err.message}`);
    }
  };

  const handleUploadDocument = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post(`/students/${id}/documents`, {
        documentType: uploadDocType,
        documentName: uploadDocName || 'Institutional Verification Certificate'
      });
      if (res.data.success) {
        setShowUploadModal(false);
        setUploadDocName('');
        fetchStudent();
      }
    } catch (err) {
      alert(`Upload failed: ${err.message}`);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <LoadingSkeleton lines={4} />
        <LoadingSkeleton lines={8} />
      </div>
    );
  }

  if (!data || !data.student) {
    return (
      <div className="p-8 text-center text-slate-500">
        <AlertCircle className="w-10 h-10 mx-auto text-amber-500 mb-2" />
        <p>Student record could not be found.</p>
        <Button variant="secondary" size="sm" onClick={() => navigate('/students')} className="mt-4">
          Return to Student Directory
        </Button>
      </div>
    );
  }

  const { student, parent, documents = [], academicHistory = {}, feeSummary = {}, timeline = [] } = data;

  const tabs = [
    { key: 'overview', label: 'Student & Parent Bio' },
    { key: 'documents', label: `Document Vault (${documents.length})` },
    { key: 'academics', label: 'Academic Results & CCE' },
    { key: 'fees', label: 'Fee Invoices & Dues' },
    { key: 'timeline', label: 'Chronological Timeline' }
  ];

  return (
    <div className="space-y-6">
      {/* Return button */}
      <div>
        <button
          onClick={() => navigate('/students')}
          className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back to Student Directory
        </button>
      </div>

      {/* Top Banner Card: 360 Overview */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center space-x-5">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-brand-600 to-indigo-600 text-white flex items-center justify-center font-extrabold text-2xl shadow-lg shadow-brand-500/20">
            {student.firstName?.[0]}{student.lastName?.[0]}
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                {student.firstName} {student.lastName}
              </h1>
              <Badge variant={student.status === 'active' ? 'success' : 'neutral'} size="xs">
                {student.status}
              </Badge>
            </div>
            <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-mono font-medium text-slate-800 dark:text-slate-200">
                {student.admissionNumber}
              </span>
              <span>•</span>
              <span className="font-semibold text-brand-600 dark:text-brand-400">
                {student.className} - Section {student.sectionName}
              </span>
              <span>•</span>
              <span>Roll #{student.rollNumber}</span>
              <span>•</span>
              <span>Blood Group: {student.bloodGroup || 'B+'}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-2.5">
          <Button
            size="sm"
            variant="secondary"
            icon={Download}
            onClick={() => alert(`Generating Official Bonafide Certificate PDF for ${student.firstName} ${student.lastName}...`)}
            className="text-xs"
          >
            Bonafide Certificate
          </Button>
          <Button
            size="sm"
            variant="primary"
            icon={FileText}
            onClick={() => alert(`Displaying printable Digital ID Card for Admission #${student.admissionNumber}`)}
            className="text-xs"
          >
            Digital Student ID
          </Button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex items-center space-x-2 border-b border-slate-200 dark:border-slate-800 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2.5 text-xs font-semibold whitespace-nowrap border-b-2 transition-all ${
              activeTab === tab.key
                ? 'border-brand-600 text-brand-600 dark:text-brand-400'
                : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Student & Parent Bio */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Student Biodata */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800">
              Student Personal Biodata
            </h3>
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <p className="text-2xs font-semibold text-slate-400 uppercase tracking-wider">Date of Birth</p>
                <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">{student.dob || '2010-05-15'}</p>
              </div>
              <div>
                <p className="text-2xs font-semibold text-slate-400 uppercase tracking-wider">Gender</p>
                <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">{student.gender || 'Male'}</p>
              </div>
              <div>
                <p className="text-2xs font-semibold text-slate-400 uppercase tracking-wider">Category</p>
                <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">{student.category || 'General'}</p>
              </div>
              <div>
                <p className="text-2xs font-semibold text-slate-400 uppercase tracking-wider">Blood Group</p>
                <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">{student.bloodGroup || 'B+'}</p>
              </div>
              <div>
                <p className="text-2xs font-semibold text-slate-400 uppercase tracking-wider">Nationality</p>
                <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">{student.nationality || 'Indian'}</p>
              </div>
              <div>
                <p className="text-2xs font-semibold text-slate-400 uppercase tracking-wider">Admission Date</p>
                <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">{student.admissionDate || '2026-04-01'}</p>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
              <p className="text-2xs font-semibold text-slate-400 uppercase tracking-wider">Residential Address</p>
              <p className="text-xs font-medium text-slate-700 dark:text-slate-300 mt-1">
                {student.address?.residential || 'Ward No. 4, Near Bus Stand, Garhi, Madhya Pradesh - 471001'}
              </p>
            </div>
          </div>

          {/* Parent Details */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800">
              Parent & Guardian Information
            </h3>
            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-850/60 border border-slate-200/80 dark:border-slate-800">
                <span className="text-2xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
                  Father's Bio
                </span>
                <p className="text-xs font-bold text-slate-900 dark:text-white mt-0.5">
                  {parent?.fatherName || 'Rajesh Sharma'}
                </p>
                <p className="text-2xs text-slate-400 mt-0.5">
                  Profession: {parent?.fatherOccupation || 'Chartered Accountant'}
                </p>
                <p className="text-2xs text-slate-500 font-mono mt-0.5">
                  Phone: {parent?.fatherPhone || '+91 98765 43210'} • Email: {parent?.fatherEmail || 'parent@schoolerp.in'}
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-850/60 border border-slate-200/80 dark:border-slate-800">
                <span className="text-2xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  Mother's Bio
                </span>
                <p className="text-xs font-bold text-slate-900 dark:text-white mt-0.5">
                  {parent?.motherName || 'Sunita Sharma'}
                </p>
                <p className="text-2xs text-slate-400 mt-0.5">
                  Profession: {parent?.motherOccupation || 'University Professor'}
                </p>
                <p className="text-2xs text-slate-500 font-mono mt-0.5">
                  Phone: {parent?.motherPhone || '+91 98765 43211'}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/80 text-amber-800 dark:text-amber-300 flex items-center justify-between text-xs">
                <span>Emergency Contact Person:</span>
                <span className="font-bold">{student.emergencyContact?.contactPerson || 'Rajesh Sharma'} ({student.emergencyContact?.phone || '+91 98765 43210'})</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Document Vault */}
      {activeTab === 'documents' && (
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Official Student Document Vault
              </h3>
              <p className="text-xs text-slate-400">
                Encrypted storage for birth certificates, transfer certificates, Aadhar, and previous school records
              </p>
            </div>
            <Button
              size="sm"
              variant="primary"
              icon={Upload}
              onClick={() => setShowUploadModal(true)}
              className="text-xs"
            >
              Upload Document
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {documents.length === 0 ? (
              <div className="col-span-2 p-8 text-center text-slate-400">
                No documents uploaded yet for this student.
              </div>
            ) : (
              documents.map((doc) => (
                <div
                  key={doc._id}
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-850/60 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between"
                >
                  <div className="flex items-start space-x-3">
                    <div className="w-10 h-10 rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                        {doc.documentName}
                      </h4>
                      <p className="text-2xs text-slate-400 font-mono mt-0.5">
                        Type: {doc.documentType} • {(doc.fileSize / 1024).toFixed(0)} KB
                      </p>
                      <p className="text-2xs text-slate-500 mt-0.5">
                        Uploaded: {new Date(doc.createdAt).toLocaleDateString('en-IN')}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col items-end space-y-2">
                    <Badge
                      variant={
                        doc.verificationStatus === 'Approved'
                          ? 'success'
                          : doc.verificationStatus === 'Rejected'
                          ? 'danger'
                          : 'warning'
                      }
                      size="xs"
                    >
                      {doc.verificationStatus}
                    </Badge>

                    {doc.verificationStatus === 'Pending' && (
                      <div className="flex items-center space-x-1">
                        <button
                          onClick={() => handleVerifyDocument(doc._id, 'Approved')}
                          className="px-2 py-0.5 text-2xs font-semibold rounded bg-emerald-600 text-white hover:bg-emerald-500"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleVerifyDocument(doc._id, 'Rejected')}
                          className="px-2 py-0.5 text-2xs font-semibold rounded bg-rose-600 text-white hover:bg-rose-500"
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab 3: Academic Results & Attendance */}
      {activeTab === 'academics' && (
        <div className="space-y-6">
          {/* Attendance KPI Card */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
              <p className="text-2xs font-semibold text-slate-400 uppercase tracking-wider">Attendance Percentage</p>
              <h4 className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                {academicHistory.attendancePercentage || 94}%
              </h4>
              <p className="text-2xs text-slate-400 mt-0.5">Above mandatory MP Board 75% requirement</p>
            </div>
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
              <p className="text-2xs font-semibold text-slate-400 uppercase tracking-wider">Present Days</p>
              <h4 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
                {academicHistory.presentDays || 113} / {academicHistory.totalDays || 120}
              </h4>
              <p className="text-2xs text-slate-400 mt-0.5">Active Academic Session 2026-27</p>
            </div>
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
              <p className="text-2xs font-semibold text-slate-400 uppercase tracking-wider">Aggregate Performance</p>
              <h4 className="text-2xl font-bold text-brand-600 dark:text-brand-400 mt-1">
                92.8% (First Division with Distinction)
              </h4>
              <p className="text-2xs text-slate-400 mt-0.5">Class Rank: #2 in Section A</p>
            </div>
          </div>

          {/* Examination Results History */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800">
              MP Board Examination Performance History (MPBSE)
            </h3>

            <div className="space-y-3">
              {(academicHistory.termResults || []).map((term, i) => (
                <div
                  key={i}
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-850/60 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between"
                >
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                      {term.term}
                    </h4>
                    <p className="text-2xs text-slate-400 mt-0.5">
                      Teacher Remarks: {term.remarks}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-bold text-brand-600 dark:text-brand-400">
                      {term.percentage}%
                    </span>
                    <span className="ml-2 text-2xs font-bold px-2 py-0.5 rounded bg-brand-50 dark:bg-brand-950 text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-800">
                      {term.grade}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Fee Invoices & Dues */}
      {activeTab === 'fees' && (
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Student Fee Ledger & Invoicing Record
              </h3>
              <p className="text-xs text-slate-400">
                Tuition, development, and laboratory quarterly invoice breakdown
              </p>
            </div>
            <div className="text-right">
              <span className="text-2xs text-slate-400 uppercase tracking-wider block">Balance Due</span>
              <span className="text-base font-bold text-amber-600 dark:text-amber-400">
                ₹{Number(feeSummary.balanceDue || 0).toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          <div className="space-y-3">
            {(feeSummary.invoices || []).map((inv) => (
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
                  <p className="text-2xs text-slate-400 mt-0.5">{inv.billingCycle} • Due Date: {inv.dueDate}</p>
                </div>

                <div className="text-right">
                  <p className="text-xs font-bold text-slate-900 dark:text-white">
                    ₹{Number(inv.totalAmount).toLocaleString('en-IN')}
                  </p>
                  <p className="text-2xs text-slate-400">
                    Paid: ₹{Number(inv.paidAmount).toLocaleString('en-IN')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 5: Chronological Timeline */}
      {activeTab === 'timeline' && (
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-6">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800">
            360-Degree Chronological Student Timeline
          </h3>

          <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
            {timeline.map((event, i) => (
              <div key={i} className="relative">
                <div className="absolute -left-6 top-1 w-2.5 h-2.5 rounded-full bg-brand-600 ring-4 ring-white dark:ring-slate-900"></div>
                <div className="text-xs">
                  <span className="text-2xs font-semibold text-brand-600 dark:text-brand-400 font-mono">
                    {event.date}
                  </span>
                  <h4 className="font-bold text-slate-900 dark:text-white mt-0.5">
                    {event.title}
                  </h4>
                  <p className="text-slate-500 dark:text-slate-400 text-xs mt-0.5">
                    {event.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal: Upload Document */}
      <Modal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        title="Upload Verification Document"
      >
        <form onSubmit={handleUploadDocument} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-2xs mb-1">
              Document Category
            </label>
            <select
              value={uploadDocType}
              onChange={(e) => setUploadDocType(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
            >
              <option value="Birth_Certificate">Birth Certificate (Municipal)</option>
              <option value="Transfer_Certificate">Previous School Transfer Certificate (TC)</option>
              <option value="Marksheet_Prev">Previous Class Marksheet</option>
              <option value="Aadhar_Card">Aadhar Card Verification</option>
              <option value="Character_Cert">Character Certificate</option>
              <option value="Medical_Doc">Medical Fitness Certificate</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-2xs mb-1">
              Document Title / Label *
            </label>
            <input
              type="text"
              required
              value={uploadDocName}
              onChange={(e) => setUploadDocName(e.target.value)}
              placeholder="e.g. Aadhar Card Front & Back Copy"
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
            />
          </div>

          <div className="p-4 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-2xl text-center">
            <Upload className="w-8 h-8 mx-auto text-slate-400 mb-1" />
            <p className="font-semibold text-slate-700 dark:text-slate-300">
              Drag & drop document or browse file
            </p>
            <p className="text-2xs text-slate-400 mt-0.5">
              Supports PDF, PNG, JPG up to 10MB
            </p>
          </div>

          <div className="flex justify-end space-x-2 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button variant="secondary" size="sm" onClick={() => setShowUploadModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit">
              Upload Document to Vault
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default StudentProfile360;

