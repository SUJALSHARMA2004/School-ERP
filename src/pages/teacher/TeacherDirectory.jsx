import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingSkeleton from '../../components/feedback/LoadingSkeleton';
import {
  Users,
  Search,
  Plus,
  Briefcase,
  GraduationCap,
  Mail,
  Phone,
  Calendar,
  CheckCircle2,
  Clock,
  BookOpen
} from 'lucide-react';

export const TeacherDirectory = () => {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('All');
  const [showAddModal, setShowAddModal] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    designation: 'Senior PGT Teacher',
    department: 'Academics',
    qualification: 'M.Sc., B.Ed.',
    experienceYears: 5,
    specialization: 'Advanced Mathematics',
    basicSalary: 48000
  });

  const fetchTeachers = async () => {
    try {
      setLoading(true);
      const res = await api.get('/teachers', {
        params: { department: selectedDept, search }
      });
      if (res.data.success) {
        setTeachers(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching teachers directory:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeachers();
  }, [selectedDept]);

  const handleCreateTeacher = async (e) => {
    e.preventDefault();
    if (!formData.firstName || !formData.email) {
      alert('Please fill out all required fields.');
      return;
    }

    try {
      const res = await api.post('/teachers', formData);
      if (res.data.success) {
        setShowAddModal(false);
        setFormData({
          firstName: '',
          lastName: '',
          email: '',
          phone: '',
          designation: 'Senior PGT Teacher',
          department: 'Academics',
          qualification: 'M.Sc., B.Ed.',
          experienceYears: 5,
          specialization: 'Advanced Mathematics',
          basicSalary: 48000
        });
        fetchTeachers();
      }
    } catch (err) {
      alert(`Faculty creation error: ${err.message}`);
    }
  };

  const departments = ['All', 'Academics', 'Science', 'Mathematics', 'Languages', 'Humanities', 'Sports'];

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
              <Badge variant="primary" size="xs">MP Board Faculty</Badge>
              <span className="text-2xs text-slate-500 font-semibold">Total Faculty: {teachers.length} Active</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 mt-1 tracking-tight">
              Teacher & Faculty Directory
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Career Convent High School Garhi • Secondary & Higher Secondary Teaching Staff
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2.5">
          <Button
            size="sm"
            variant="primary"
            icon={Plus}
            onClick={() => setShowAddModal(true)}
            className="text-xs font-bold"
          >
            Add Faculty Member
          </Button>
        </div>
      </div>

      {/* Real Faculty Team Banner */}
      <div className="relative rounded-3xl overflow-hidden shadow-sm border border-slate-200 group h-56">
        <img
          src="/assets/faculty-stage.jpg"
          alt="Career Convent High School Garhi Faculty Team"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-transparent flex flex-col justify-end p-6 text-white">
          <span className="text-3xs font-extrabold uppercase tracking-wider bg-brand-600 text-white px-2.5 py-0.5 rounded-full w-max">
            Our Esteemed Faculty
          </span>
          <h3 className="text-base sm:text-lg font-black mt-1">
            Faculty & Management of Career Convent High School Garhi
          </h3>
          <p className="text-2xs text-slate-200 mt-0.5">
            Committed to pedagogical excellence, moral leadership, and comprehensive MP Board curriculum delivery.
          </p>
        </div>
      </div>

      {/* Faculty Workload KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
          <p className="text-2xs font-semibold uppercase tracking-wider text-slate-400">Total Teaching Staff</p>
          <h4 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">68 Educators</h4>
          <p className="text-2xs text-emerald-600 dark:text-emerald-400 mt-0.5 font-medium">96.5% Present Today</p>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
          <p className="text-2xs font-semibold uppercase tracking-wider text-slate-400">Post Graduate (PGT)</p>
          <h4 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">34 Masters</h4>
          <p className="text-2xs text-brand-600 dark:text-brand-400 mt-0.5 font-medium">Classes 11 & 12</p>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
          <p className="text-2xs font-semibold uppercase tracking-wider text-slate-400">Trained Graduate (TGT)</p>
          <h4 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">26 Faculty</h4>
          <p className="text-2xs text-slate-400 mt-0.5">Classes 6 through 10</p>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
          <p className="text-2xs font-semibold uppercase tracking-wider text-slate-400">Average Workload</p>
          <h4 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">24 Periods / wk</h4>
          <p className="text-2xs text-emerald-600 dark:text-emerald-400 mt-0.5 font-medium">Balanced Distribution</p>
        </div>
      </div>

      {/* Department Filter Toolbar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by faculty name, designation, specialization, code..."
              className="w-full bg-slate-50 dark:bg-slate-800/80 text-xs text-slate-800 dark:text-slate-100 pl-9 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-brand-500"
            />
          </div>

          <Button size="sm" variant="secondary" onClick={fetchTeachers} className="text-xs">
            Search Directory
          </Button>
        </div>

        <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 text-2xs">
          <span className="text-slate-400 font-semibold uppercase tracking-wider mr-1">Department:</span>
          {departments.map((dept) => (
            <button
              key={dept}
              onClick={() => setSelectedDept(dept)}
              className={`px-3 py-1 rounded-full font-medium transition-colors shrink-0 ${
                selectedDept === dept
                  ? 'bg-brand-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {dept}
            </button>
          ))}
        </div>
      </div>

      {/* Teachers Directory Table */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600 dark:text-slate-400">
            <thead className="bg-slate-50 dark:bg-slate-850/80 text-2xs uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 font-semibold">
              <tr>
                <th className="py-3.5 px-4">Faculty Member</th>
                <th className="py-3.5 px-4">Employee Code</th>
                <th className="py-3.5 px-4">Designation</th>
                <th className="py-3.5 px-4">Department</th>
                <th className="py-3.5 px-4">Qualifications & Subject</th>
                <th className="py-3.5 px-4">Experience</th>
                <th className="py-3.5 px-4">Contact</th>
                <th className="py-3.5 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan="8" className="p-8 text-center">
                    <LoadingSkeleton lines={4} />
                  </td>
                </tr>
              ) : teachers.length === 0 ? (
                <tr>
                  <td colSpan="8" className="p-8 text-center text-slate-400">
                    No faculty records found.
                  </td>
                </tr>
              ) : (
                teachers.map((t) => (
                  <tr key={t._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/30 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white flex items-center justify-center font-bold text-xs shadow-sm">
                          {t.fullName?.[0] || 'T'}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white">
                            {t.fullName}
                          </p>
                          <p className="text-2xs text-slate-400">{t.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono font-medium text-slate-800 dark:text-slate-200">
                      {t.employeeCode}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-900 dark:text-white">
                      {t.designation}
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-2xs px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-semibold text-brand-600 dark:text-brand-400">
                        {t.department}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <p className="text-slate-800 dark:text-slate-200 font-medium">{t.qualification}</p>
                      <p className="text-2xs text-slate-400">{t.specialization || 'General Curriculum'}</p>
                    </td>
                    <td className="py-3 px-4">
                      {t.experienceYears || 5} Years Exp
                    </td>
                    <td className="py-3 px-4 font-mono text-2xs text-slate-500">
                      {t.phone}
                    </td>
                    <td className="py-3 px-4">
                      <Badge variant={t.employmentStatus === 'Active' ? 'success' : 'neutral'} size="xs">
                        {t.employmentStatus}
                      </Badge>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Add Faculty Member */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add Academic Faculty / Staff"
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleCreateTeacher} className="space-y-4 text-xs">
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
                placeholder="e.g. Meenakshi"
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
                placeholder="e.g. Iyer"
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-2xs mb-1">
                Official Email *
              </label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="meenakshi.iyer@schoolerp.in"
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-2xs mb-1">
                Phone Number
              </label>
              <input
                type="text"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+91 98777 88990"
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-2xs mb-1">
                Designation
              </label>
              <input
                type="text"
                value={formData.designation}
                onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-2xs mb-1">
                Department
              </label>
              <select
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              >
                <option value="Academics">Academics</option>
                <option value="Science">Science</option>
                <option value="Mathematics">Mathematics</option>
                <option value="Languages">Languages</option>
                <option value="Humanities">Humanities</option>
                <option value="Sports">Sports</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-2xs mb-1">
                Highest Qualification
              </label>
              <input
                type="text"
                value={formData.qualification}
                onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
                placeholder="M.Sc. Physics, B.Ed."
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-2xs mb-1">
                Years Experience
              </label>
              <input
                type="number"
                value={formData.experienceYears}
                onChange={(e) => setFormData({ ...formData, experienceYears: e.target.value })}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-2xs mb-1">
                Basic Monthly Salary (₹)
              </label>
              <input
                type="number"
                value={formData.basicSalary}
                onChange={(e) => setFormData({ ...formData, basicSalary: e.target.value })}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              />
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button variant="secondary" size="sm" onClick={() => setShowAddModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit">
              Provision Faculty Profile & System Login
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default TeacherDirectory;

