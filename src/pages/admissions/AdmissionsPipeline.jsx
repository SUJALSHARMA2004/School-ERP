import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingSkeleton from '../../components/feedback/LoadingSkeleton';
import {
  Users,
  UserPlus,
  Search,
  Filter,
  CheckCircle,
  XCircle,
  Clock,
  ArrowRight,
  TrendingUp,
  Award,
  Phone,
  Mail,
  GraduationCap,
  Sparkles,
  FileText,
  ChevronRight,
  Check,
  Calendar
} from 'lucide-react';

export const AdmissionsPipeline = () => {
  const [inquiries, setInquiries] = useState([]);
  const [stats, setStats] = useState({
    totalInquiries: 0,
    newCount: 0,
    contactedCount: 0,
    testScheduledCount: 0,
    approvedCount: 0,
    admittedCount: 0,
    rejectedCount: 0,
    conversionRate: 0
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');

  // Modals
  const [showNewModal, setShowNewModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showConvertModal, setShowConvertModal] = useState(false);
  const [selectedInquiry, setSelectedInquiry] = useState(null);

  // Form states
  const [submitting, setSubmitting] = useState(false);
  const [actionSuccess, setActionSuccess] = useState('');
  const [newForm, setNewForm] = useState({
    parentName: '',
    email: '',
    phone: '',
    studentName: '',
    dob: '2012-04-15',
    gender: 'Male',
    applyingForClass: 'Class 10',
    previousSchool: '',
    source: 'Direct Walk-in',
    notes: ''
  });

  const [statusForm, setStatusForm] = useState({
    status: 'Approved',
    entranceTestScore: 85,
    interviewRemarks: '',
    rejectionReason: ''
  });

  const fetchInquiries = async () => {
    try {
      setLoading(true);
      const [inqRes, statsRes] = await Promise.all([
        api.get('/admissions/inquiries', {
          params: { status: selectedStatus, search }
        }),
        api.get('/admissions/stats')
      ]);

      if (inqRes.data.success) {
        setInquiries(inqRes.data.data);
      }
      if (statsRes.data.success) {
        setStats(statsRes.data.metrics);
      }
    } catch (err) {
      console.error('Error fetching admission data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInquiries();
  }, [selectedStatus, search]);

  const handleCreateInquiry = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const res = await api.post('/admissions/inquiries', newForm);
      if (res.data.success) {
        setActionSuccess(`Enquiry ${res.data.data.inquiryNumber} created successfully!`);
        setShowNewModal(false);
        setNewForm({
          parentName: '',
          email: '',
          phone: '',
          studentName: '',
          dob: '2012-04-15',
          gender: 'Male',
          applyingForClass: 'Class 10',
          previousSchool: '',
          source: 'Direct Walk-in',
          notes: ''
        });
        fetchInquiries();
        setTimeout(() => setActionSuccess(''), 4000);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error creating enquiry');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    if (!selectedInquiry) return;
    try {
      setSubmitting(true);
      const res = await api.patch(`/admissions/inquiries/${selectedInquiry._id}`, statusForm);
      if (res.data.success) {
        setActionSuccess(`Inquiry #${selectedInquiry.inquiryNumber} updated to ${statusForm.status}`);
        setShowStatusModal(false);
        setSelectedInquiry(null);
        fetchInquiries();
        setTimeout(() => setActionSuccess(''), 4000);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error updating status');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConvertToAdmission = async () => {
    if (!selectedInquiry) return;
    try {
      setSubmitting(true);
      const res = await api.post(`/admissions/inquiries/${selectedInquiry._id}/convert`, {});
      if (res.data.success) {
        setActionSuccess(`Student ${res.data.data.studentName} successfully enrolled with Admission #${res.data.data.admissionNumber}! Initial fee invoice generated.`);
        setShowConvertModal(false);
        setSelectedInquiry(null);
        fetchInquiries();
        setTimeout(() => setActionSuccess(''), 6000);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error converting student admission');
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'New':
        return <Badge variant="primary" dot>New Lead</Badge>;
      case 'Contacted':
        return <Badge variant="warning" dot>Contacted</Badge>;
      case 'Test_Scheduled':
        return <Badge variant="purple" dot>Test Scheduled</Badge>;
      case 'Approved':
        return <Badge variant="success" dot>Approved</Badge>;
      case 'Admitted':
        return <Badge variant="emerald" dot>Enrolled</Badge>;
      case 'Rejected':
        return <Badge variant="danger" dot>Rejected</Badge>;
      default:
        return <Badge variant="neutral">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner / Breadcrumb */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200/90 shadow-sm">
        <div className="flex items-center space-x-3.5">
          <img
            src="/assets/school-logo.png"
            alt="School Crest"
            className="w-14 h-14 object-contain rounded-2xl bg-white p-1 border border-slate-200 shadow-xs flex-shrink-0"
          />
          <div>
            <div className="flex items-center space-x-2 text-brand-700 text-xs font-bold uppercase tracking-wider mb-0.5">
              <GraduationCap className="w-4 h-4 text-brand-600" />
              <span>MP Board (MPBSE) Admissions</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Admissions Pipeline & Student Intake
            </h1>
            <p className="text-xs text-slate-500 mt-0.5 font-medium">
              Career Convent High School Garhi • Track inquiries, entrance evaluations, and auto-enroll admitted applicants.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="primary"
            icon={UserPlus}
            onClick={() => setShowNewModal(true)}
            className="shadow-sm font-bold text-xs"
          >
            Register New Enquiry
          </Button>
        </div>
      </div>

      {/* Visual Campus Life Banner */}
      <div className="relative rounded-3xl overflow-hidden shadow-sm border border-slate-200 group h-48">
        <img
          src="/assets/students-circle.jpg"
          alt="Happy Students at Career Convent High School Garhi"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-transparent flex flex-col justify-end p-5 text-white">
          <span className="text-3xs font-extrabold uppercase tracking-wider bg-brand-600 text-white px-2.5 py-0.5 rounded-full w-max">
            Admissions Open 2026-27
          </span>
          <h3 className="text-base font-extrabold mt-1">
            Welcome New Students to Career Convent High School Garhi
          </h3>
          <p className="text-2xs text-slate-300">
            High-standard education, modern curriculum under MP Board, state-of-the-art facilities, and sports grounds.
          </p>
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

      {/* Conversion Funnel KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
        <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Total Enquiries</span>
            <Users className="w-4 h-4 text-blue-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-white">
            {stats.totalInquiries}
          </div>
          <span className="text-2xs text-slate-400 mt-1 block">Active Academic Year 2026-27</span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Under Review</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-amber-400">
            {stats.newCount + stats.contactedCount}
          </div>
          <span className="text-2xs text-slate-400 mt-1 block">{stats.newCount} New • {stats.contactedCount} Contacted</span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Entrance Tests</span>
            <Award className="w-4 h-4 text-purple-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-purple-400">
            {stats.testScheduledCount}
          </div>
          <span className="text-2xs text-slate-400 mt-1 block">Awaiting / Test Conducted</span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Approved Leads</span>
            <CheckCircle className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-emerald-400">
            {stats.approvedCount}
          </div>
          <span className="text-2xs text-slate-400 mt-1 block">Ready for Enrollment</span>
        </div>

        <div className="col-span-2 lg:col-span-1 bg-gradient-to-br from-indigo-950/60 to-slate-900 border border-indigo-800/40 p-4 rounded-xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-indigo-300">Conversion Rate</span>
            <TrendingUp className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-white flex items-baseline space-x-1">
            <span>{stats.conversionRate}%</span>
            <span className="text-xs text-indigo-300 font-normal">({stats.admittedCount} Enrolled)</span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-1.5 mt-2 overflow-hidden">
            <div
              className="bg-indigo-500 h-1.5 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, stats.conversionRate)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Status Filter Chips */}
        <div className="flex items-center space-x-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          {[
            { id: 'all', label: 'All Inquiries' },
            { id: 'New', label: 'New' },
            { id: 'Contacted', label: 'Contacted' },
            { id: 'Test_Scheduled', label: 'Entrance Test' },
            { id: 'Approved', label: 'Approved' },
            { id: 'Admitted', label: 'Enrolled' },
            { id: 'Rejected', label: 'Rejected' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedStatus(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                selectedStatus === tab.id
                  ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search input */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search student, parent, phone..."
            className="w-full bg-slate-950 border border-slate-700/80 rounded-lg pl-9 pr-4 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
          />
        </div>
      </div>

      {/* Inquiries Table */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-8 space-y-3">
            <LoadingSkeleton className="h-6 w-1/3" />
            <LoadingSkeleton className="h-10 w-full" />
            <LoadingSkeleton className="h-10 w-full" />
            <LoadingSkeleton className="h-10 w-full" />
          </div>
        ) : inquiries.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <Users className="w-12 h-12 text-slate-600 mx-auto" />
            <h3 className="text-base font-semibold text-white">No Admission Inquiries Found</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              There are no student inquiries matching your active filters. Click 'Register New Enquiry' to add an applicant.
            </p>
            <Button
              variant="outline"
              size="sm"
              icon={UserPlus}
              onClick={() => setShowNewModal(true)}
            >
              Register First Enquiry
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-850/80 uppercase tracking-wider text-2xs font-semibold text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-3.5 px-4">Inquiry Ref & Student</th>
                  <th className="py-3.5 px-4">Class Applied</th>
                  <th className="py-3.5 px-4">Parent Details</th>
                  <th className="py-3.5 px-4">Entrance Score</th>
                  <th className="py-3.5 px-4">Pipeline Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {inquiries.map((inq) => (
                  <tr key={inq._id} className="hover:bg-slate-800/40 transition-colors">
                    {/* Inquiry Ref & Student */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-full bg-blue-600/20 text-blue-400 flex items-center justify-center font-bold text-xs border border-blue-500/30">
                          {inq.studentName?.charAt(0) || 'S'}
                        </div>
                        <div>
                          <p className="font-semibold text-white text-sm">{inq.studentName}</p>
                          <div className="flex items-center space-x-2 text-2xs text-slate-400">
                            <span className="font-mono text-blue-300">{inq.inquiryNumber}</span>
                            <span>•</span>
                            <span>{inq.gender}</span>
                            <span>•</span>
                            <span>DOB: {inq.dob || 'N/A'}</span>
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Class Applied */}
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-white">{inq.applyingForClass}</div>
                      <div className="text-2xs text-slate-400 truncate max-w-xs">
                        Prev: {inq.previousSchool || 'Direct Admission'}
                      </div>
                    </td>

                    {/* Parent Details */}
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-white">{inq.parentName}</div>
                      <div className="flex items-center space-x-2 text-2xs text-slate-400 mt-0.5">
                        <span className="flex items-center"><Phone className="w-3 h-3 mr-1 text-slate-400" />{inq.phone}</span>
                        {inq.email && (
                          <span className="flex items-center"><Mail className="w-3 h-3 mr-1 text-slate-400" />{inq.email}</span>
                        )}
                      </div>
                    </td>

                    {/* Entrance Score */}
                    <td className="py-3.5 px-4">
                      {inq.entranceTestScore !== null && inq.entranceTestScore !== undefined ? (
                        <div className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md bg-purple-500/10 border border-purple-500/30 text-purple-300 font-semibold font-mono text-xs">
                          <Award className="w-3 h-3 text-purple-400" />
                          <span>{inq.entranceTestScore}/100</span>
                        </div>
                      ) : (
                        <span className="text-slate-500 text-2xs italic">Not Tested</span>
                      )}
                    </td>

                    {/* Status Badge */}
                    <td className="py-3.5 px-4">
                      {getStatusBadge(inq.status)}
                    </td>

                    {/* Action Buttons */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        {/* Status Update Button */}
                        {inq.status !== 'Admitted' && (
                          <button
                            onClick={() => {
                              setSelectedInquiry(inq);
                              setStatusForm({
                                status: inq.status === 'New' ? 'Contacted' : inq.status === 'Contacted' ? 'Test_Scheduled' : 'Approved',
                                entranceTestScore: inq.entranceTestScore || 85,
                                interviewRemarks: inq.interviewRemarks || '',
                                rejectionReason: inq.rejectionReason || ''
                              });
                              setShowStatusModal(true);
                            }}
                            className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700 hover:text-white transition-colors"
                          >
                            Update Stage
                          </button>
                        )}

                        {/* Convert to Admission Button */}
                        {inq.status === 'Approved' && (
                          <button
                            onClick={() => {
                              setSelectedInquiry(inq);
                              setShowConvertModal(true);
                            }}
                            className="px-3 py-1 text-xs font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-500 shadow-sm shadow-emerald-600/30 transition-all flex items-center space-x-1"
                          >
                            <Sparkles className="w-3 h-3" />
                            <span>Enroll Student</span>
                          </button>
                        )}

                        {inq.status === 'Admitted' && (
                          <span className="text-2xs text-emerald-400 font-semibold flex items-center">
                            <Check className="w-3.5 h-3.5 mr-1" />
                            Enrolled
                          </span>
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

      {/* MODAL 1: Register New Admission Inquiry */}
      <Modal
        isOpen={showNewModal}
        onClose={() => setShowNewModal(false)}
        title="Register New Student Admission Enquiry"
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleCreateInquiry} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Student Full Name *
              </label>
              <input
                type="text"
                required
                value={newForm.studentName}
                onChange={(e) => setNewForm({ ...newForm, studentName: e.target.value })}
                placeholder="e.g. Kabir Malhotra"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Applying for Class *
              </label>
              <select
                value={newForm.applyingForClass}
                onChange={(e) => setNewForm({ ...newForm, applyingForClass: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
              >
                <option value="Nursery">Nursery / KG</option>
                <option value="Class 1">Class 1</option>
                <option value="Class 2">Class 2</option>
                <option value="Class 3">Class 3</option>
                <option value="Class 4">Class 4</option>
                <option value="Class 5">Class 5</option>
                <option value="Class 6">Class 6</option>
                <option value="Class 7">Class 7</option>
                <option value="Class 8">Class 8</option>
                <option value="Class 9">Class 9</option>
                <option value="Class 10">Class 10</option>
                <option value="Class 11 Science">Class 11 (Science)</option>
                <option value="Class 11 Commerce">Class 11 (Commerce)</option>
                <option value="Class 12">Class 12</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Parent / Guardian Name *
              </label>
              <input
                type="text"
                required
                value={newForm.parentName}
                onChange={(e) => setNewForm({ ...newForm, parentName: e.target.value })}
                placeholder="e.g. Sanjay Malhotra"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Mobile Number *
              </label>
              <input
                type="tel"
                required
                value={newForm.phone}
                onChange={(e) => setNewForm({ ...newForm, phone: e.target.value })}
                placeholder="+91 98222 11000"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Parent Email Address
              </label>
              <input
                type="email"
                value={newForm.email}
                onChange={(e) => setNewForm({ ...newForm, email: e.target.value })}
                placeholder="sanjay.malhotra@example.com"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Date of Birth
              </label>
              <input
                type="date"
                value={newForm.dob}
                onChange={(e) => setNewForm({ ...newForm, dob: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Gender
              </label>
              <select
                value={newForm.gender}
                onChange={(e) => setNewForm({ ...newForm, gender: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Enquiry Source
              </label>
              <select
                value={newForm.source}
                onChange={(e) => setNewForm({ ...newForm, source: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
              >
                <option value="Direct Walk-in">Direct Walk-in</option>
                <option value="Website Enquiry">Website Enquiry</option>
                <option value="Referral by Parent">Referral by Parent</option>
                <option value="Social Media / Ads">Social Media / Ads</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Previous School & City
            </label>
            <input
              type="text"
              value={newForm.previousSchool}
              onChange={(e) => setNewForm({ ...newForm, previousSchool: e.target.value })}
              placeholder="e.g. Govt Middle School, Garhi"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Counselor Notes / Stream Preferences
            </label>
            <textarea
              rows={2}
              value={newForm.notes}
              onChange={(e) => setNewForm({ ...newForm, notes: e.target.value })}
              placeholder="e.g. Interested in science laboratory curriculum, requests bus route #4"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowNewModal(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              loading={submitting}
            >
              Register Applicant
            </Button>
          </div>
        </form>
      </Modal>

      {/* MODAL 2: Update Pipeline Stage & Entrance Test */}
      <Modal
        isOpen={showStatusModal}
        onClose={() => setShowStatusModal(false)}
        title={`Update Stage: ${selectedInquiry?.studentName} (${selectedInquiry?.inquiryNumber})`}
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleUpdateStatus} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Pipeline Stage *
            </label>
            <select
              value={statusForm.status}
              onChange={(e) => setStatusForm({ ...statusForm, status: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 font-medium"
            >
              <option value="New">New Lead</option>
              <option value="Contacted">Contacted & Counselor Scheduled</option>
              <option value="Test_Scheduled">Entrance Test Scheduled / Conducted</option>
              <option value="Approved">Approved for Admission (Eligible for Enrollment)</option>
              <option value="Rejected">Rejected / Ineligible</option>
            </select>
          </div>

          {statusForm.status === 'Test_Scheduled' || statusForm.status === 'Approved' ? (
            <div className="p-3 bg-purple-950/30 border border-purple-800/40 rounded-xl space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-purple-300">
                  Entrance Examination Score (out of 100)
                </label>
                <span className="text-sm font-bold text-purple-400 font-mono">
                  {statusForm.entranceTestScore} / 100
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={statusForm.entranceTestScore}
                onChange={(e) => setStatusForm({ ...statusForm, entranceTestScore: Number(e.target.value) })}
                className="w-full accent-purple-500"
              />
              <input
                type="text"
                value={statusForm.interviewRemarks}
                onChange={(e) => setStatusForm({ ...statusForm, interviewRemarks: e.target.value })}
                placeholder="Interview & test evaluator remarks (e.g. Strong in math & logic)"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-purple-500"
              />
            </div>
          ) : null}

          {statusForm.status === 'Rejected' && (
            <div>
              <label className="text-xs font-semibold text-rose-400 block mb-1">
                Reason for Rejection *
              </label>
              <input
                type="text"
                required
                value={statusForm.rejectionReason}
                onChange={(e) => setStatusForm({ ...statusForm, rejectionReason: e.target.value })}
                placeholder="e.g. Did not meet minimum age or prerequisite eligibility"
                className="w-full bg-slate-950 border border-rose-900 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-500"
              />
            </div>
          )}

          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowStatusModal(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              loading={submitting}
            >
              Save Pipeline Stage
            </Button>
          </div>
        </form>
      </Modal>

      {/* MODAL 3: Convert Approved Inquiry to Enrolled Student */}
      <Modal
        isOpen={showConvertModal}
        onClose={() => setShowConvertModal(false)}
        title="Confirm Student Enrollment & Invoice Generation"
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <div className="p-4 bg-emerald-950/40 border border-emerald-800/40 rounded-xl space-y-2">
            <div className="flex items-center space-x-2 text-emerald-400 font-semibold text-sm">
              <Sparkles className="w-4 h-4" />
              <span>Official Student Enrollment</span>
            </div>
            <p className="text-xs text-slate-300">
              You are about to admit <strong className="text-white">{selectedInquiry?.studentName}</strong> into <strong className="text-white">{selectedInquiry?.applyingForClass}</strong>.
            </p>
          </div>

          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-1.5 text-xs text-slate-400">
            <div className="flex justify-between">
              <span>Parent Name:</span>
              <span className="text-slate-200 font-medium">{selectedInquiry?.parentName}</span>
            </div>
            <div className="flex justify-between">
              <span>Contact Phone:</span>
              <span className="text-slate-200 font-medium">{selectedInquiry?.phone}</span>
            </div>
            <div className="flex justify-between">
              <span>Entrance Score:</span>
              <span className="text-purple-300 font-mono font-bold">{selectedInquiry?.entranceTestScore || 'Exempted'}/100</span>
            </div>
            <div className="flex justify-between">
              <span>Action:</span>
              <span className="text-emerald-400 font-semibold">Generates Admission # & Term 1 Invoice</span>
            </div>
          </div>

          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowConvertModal(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              loading={submitting}
              onClick={handleConvertToAdmission}
              className="bg-emerald-600 hover:bg-emerald-500 shadow-lg shadow-emerald-600/30"
            >
              Confirm & Enroll Student
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AdmissionsPipeline;

