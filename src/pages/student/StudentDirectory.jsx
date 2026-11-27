import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingSkeleton from '../../components/feedback/LoadingSkeleton';
import {
  GraduationCap,
  Search,
  Plus,
  Filter,
  Eye,
  FileText,
  UserPlus,
  Download,
  Calendar,
  Phone,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export const StudentDirectory = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('active');
  const [showAddModal, setShowAddModal] = useState(false);
  const navigate = useNavigate();

  // Registration Form State
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    dob: '2011-05-15',
    gender: 'Male',
    bloodGroup: 'B+',
    category: 'General',
    fatherName: '',
    fatherPhone: '',
    fatherEmail: '',
    fatherOccupation: '',
    motherName: '',
    residentialAddress: ''
  });

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const res = await api.get('/students', {
        params: { status: statusFilter, search }
      });
      if (res.data.success) {
        setStudents(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching student directory:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [statusFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchStudents();
  };

  const handleRegisterStudent = async (e) => {
    e.preventDefault();
    if (!formData.firstName || !formData.lastName || !formData.fatherName) {
      alert('Please fill out all mandatory fields.');
      return;
    }

    try {
      const res = await api.post('/students', formData);
      if (res.data.success) {
        setShowAddModal(false);
        setFormData({
          firstName: '',
          lastName: '',
          dob: '2011-05-15',
          gender: 'Male',
          bloodGroup: 'B+',
          category: 'General',
          fatherName: '',
          fatherPhone: '',
          fatherEmail: '',
          fatherOccupation: '',
          motherName: '',
          residentialAddress: ''
        });
        fetchStudents();
      }
    } catch (err) {
      alert(`Registration error: ${err.message}`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-white border border-slate-200/90 shadow-sm">
        <div className="flex items-center space-x-3.5">
          <img
            src="/assets/school-logo.png"
            alt="School Crest"
            className="w-12 h-12 object-contain rounded-2xl bg-white p-1 border border-slate-200 shadow-xs flex-shrink-0"
          />
          <div>
            <div className="flex items-center space-x-2">
              <Badge variant="primary" size="xs">MP Board (MPBSE) Roster</Badge>
              <span className="text-2xs text-slate-500 font-semibold">Total Enrolled: {students.length} Students</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 mt-1 tracking-tight">
              Student 360° Management & Directory
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Career Convent High School Garhi • Complete student records, MP Board enrollment, and parent links
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2.5">
          <Button
            size="sm"
            variant="primary"
            icon={UserPlus}
            onClick={() => setShowAddModal(true)}
            className="text-xs font-bold"
          >
            Enroll New Student
          </Button>
        </div>
      </div>

      {/* Real Students Photo Banner */}
      <div className="relative rounded-3xl overflow-hidden shadow-sm border border-slate-200 group h-52">
        <img
          src="/assets/students-circle.jpg"
          alt="Career Convent High School Students Community"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-transparent flex flex-col justify-end p-6 text-white">
          <span className="text-3xs font-extrabold uppercase tracking-wider bg-emerald-600 text-white px-2.5 py-0.5 rounded-full w-max">
            Student Community
          </span>
          <h3 className="text-base sm:text-lg font-black mt-1">
            Student Life at Career Convent High School Garhi
          </h3>
          <p className="text-2xs text-slate-200 mt-0.5">
            Empowering students from Class 1 through Class 10 with academic discipline, curiosity, and sports.
          </p>
        </div>
      </div>

      {/* Search and Filters Toolbar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <form onSubmit={handleSearchSubmit} className="relative flex-1 w-full max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by student name, admission number, roll no..."
            className="w-full bg-slate-50 dark:bg-slate-800/80 text-xs text-slate-800 dark:text-slate-100 pl-9 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-brand-500"
          />
        </form>

        <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
          <span className="text-2xs font-semibold text-slate-400 uppercase tracking-wider">Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-700 dark:text-slate-200 focus:outline-none focus:border-brand-500"
          >
            <option value="active">Active Enrolled</option>
            <option value="all">All Records</option>
            <option value="transferred">Transferred</option>
            <option value="alumni">Alumni</option>
          </select>
          <Button size="sm" variant="secondary" onClick={fetchStudents} className="text-xs">
            Filter
          </Button>
        </div>
      </div>

      {/* Students Data Table */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600 dark:text-slate-400">
            <thead className="bg-slate-50 dark:bg-slate-850/80 text-2xs uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 font-semibold">
              <tr>
                <th className="py-3.5 px-4">Student Details</th>
                <th className="py-3.5 px-4">Admission No</th>
                <th className="py-3.5 px-4">Class & Section</th>
                <th className="py-3.5 px-4">Roll No</th>
                <th className="py-3.5 px-4">Parent / Guardian</th>
                <th className="py-3.5 px-4">Contact Phone</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">360° Profile</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan="8" className="p-8 text-center">
                    <LoadingSkeleton lines={4} />
                  </td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td colSpan="8" className="p-8 text-center text-slate-400">
                    No student records match the active criteria.
                  </td>
                </tr>
              ) : (
                students.map((stu) => (
                  <tr key={stu._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/30 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-500 text-white flex items-center justify-center font-bold text-xs shadow-sm">
                          {stu.firstName?.[0]}{stu.lastName?.[0]}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white">
                            {stu.firstName} {stu.lastName}
                          </p>
                          <p className="text-2xs text-slate-400">
                            DOB: {stu.dob || '2010-05-15'} • Blood: {stu.bloodGroup || 'B+'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono font-medium text-slate-800 dark:text-slate-200">
                      {stu.admissionNumber}
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-medium text-slate-900 dark:text-white">
                        {stu.className || 'Class 10'} - {stu.sectionName || 'A'}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono">
                      #{stu.rollNumber}
                    </td>
                    <td className="py-3 px-4">
                      <p className="text-slate-900 dark:text-white font-medium">
                        {stu.emergencyContact?.contactPerson || 'Parent Contact'}
                      </p>
                      <p className="text-2xs text-slate-400">
                        {stu.emergencyContact?.relationship || 'Father'}
                      </p>
                    </td>
                    <td className="py-3 px-4 font-mono text-2xs text-slate-500">
                      {stu.emergencyContact?.phone || '+91 98765 43210'}
                    </td>
                    <td className="py-3 px-4">
                      <Badge variant={stu.status === 'active' ? 'success' : 'neutral'} size="xs">
                        {stu.status}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Button
                        size="sm"
                        variant="secondary"
                        icon={Eye}
                        onClick={() => navigate(`/students/${stu._id}/360`)}
                        className="text-xs"
                      >
                        View 360°
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Enroll New Student */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Institutional Student Enrollment (MP Board Format)"
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleRegisterStudent} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-2xs mb-1">
                First Name *
              </label>
              <input
                type="text"
                required
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                placeholder="e.g. Aarav"
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-2xs mb-1">
                Last Name *
              </label>
              <input
                type="text"
                required
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                placeholder="e.g. Sharma"
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-2xs mb-1">
                Date of Birth *
              </label>
              <input
                type="date"
                required
                value={formData.dob}
                onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-2xs mb-1">
                Gender
              </label>
              <select
                value={formData.gender}
                onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-2xs mb-1">
                Blood Group
              </label>
              <select
                value={formData.bloodGroup}
                onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              >
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
              </select>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <h4 className="text-2xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400 mb-2">
              Parent & Guardian Information
            </h4>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-2xs mb-1">
                  Father's Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.fatherName}
                  onChange={(e) => setFormData({ ...formData, fatherName: e.target.value })}
                  placeholder="e.g. Rajesh Sharma"
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-2xs mb-1">
                  Father's Phone Number *
                </label>
                <input
                  type="text"
                  required
                  value={formData.fatherPhone}
                  onChange={(e) => setFormData({ ...formData, fatherPhone: e.target.value })}
                  placeholder="+91 98765 43210"
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-3">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-2xs mb-1">
                  Parent Email (For Portal Access)
                </label>
                <input
                  type="email"
                  value={formData.fatherEmail}
                  onChange={(e) => setFormData({ ...formData, fatherEmail: e.target.value })}
                  placeholder="parent@schoolerp.in"
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-2xs mb-1">
                  Father's Occupation
                </label>
                <input
                  type="text"
                  value={formData.fatherOccupation}
                  onChange={(e) => setFormData({ ...formData, fatherOccupation: e.target.value })}
                  placeholder="e.g. Senior Software Engineer"
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
                />
              </div>
            </div>

            <div className="mt-3">
              <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-2xs mb-1">
                Residential Street Address
              </label>
              <input
                type="text"
                value={formData.residentialAddress}
                onChange={(e) => setFormData({ ...formData, residentialAddress: e.target.value })}
                placeholder="Ward No. 4, Near Bus Stand, Garhi, MP - 471001"
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              />
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button variant="secondary" size="sm" onClick={() => setShowAddModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit">
              Complete Enrollment & Generate Roll No
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default StudentDirectory;

