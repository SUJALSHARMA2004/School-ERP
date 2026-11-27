import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import LoadingSkeleton from '../../components/feedback/LoadingSkeleton';
import {
  Building2,
  Plus,
  MapPin,
  Phone,
  Mail,
  Globe,
  Award,
  CheckCircle2,
  Edit2,
  Layers,
  Sparkles
} from 'lucide-react';

export const SchoolsManagement = () => {
  const [schools, setSchools] = useState([]);
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddBranchModal, setShowAddBranchModal] = useState(false);
  const [showEditSchoolModal, setShowEditSchoolModal] = useState(false);
  const [activeSchool, setActiveSchool] = useState(null);

  // Form states
  const [branchForm, setBranchForm] = useState({
    branchName: '',
    branchCode: '',
    address: '',
    phone: '',
    email: '',
    isMainBranch: false
  });

  const [schoolForm, setSchoolForm] = useState({
    name: 'Career Convent High School Garhi',
    board: 'MPBSE',
    affiliationNumber: '2026/10293',
    address: { street: 'Garhi', city: 'Garhi', state: 'Madhya Pradesh', pincode: '471515', country: 'India' },
    contact: { phone: '+91 99000 11223', email: 'careerconventgarhi@gmail.com', website: '' }
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [schoolsRes, branchesRes] = await Promise.all([
        api.get('/superadmin/schools'),
        api.get('/superadmin/branches')
      ]);

      if (schoolsRes.data.success) {
        setSchools(schoolsRes.data.data);
        if (schoolsRes.data.data.length > 0) {
          setActiveSchool(schoolsRes.data.data[0]);
          setSchoolForm({
            name: schoolsRes.data.data[0].name || 'Career Convent High School Garhi',
            board: 'MPBSE',
            affiliationNumber: schoolsRes.data.data[0].affiliationNumber || '2026/10293',
            address: schoolsRes.data.data[0].address || {},
            contact: schoolsRes.data.data[0].contact || {}
          });
        }
      }

      if (branchesRes.data.success) {
        setBranches(branchesRes.data.data);
      }
    } catch (err) {
      console.error('Error loading school management data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateBranch = async (e) => {
    e.preventDefault();
    if (!branchForm.branchName || !branchForm.branchCode) {
      alert('Please fill out all required fields');
      return;
    }

    try {
      const res = await api.post('/superadmin/branches', {
        ...branchForm,
        schoolId: activeSchool?._id
      });
      if (res.data.success) {
        setShowAddBranchModal(false);
        setBranchForm({
          branchName: '',
          branchCode: '',
          address: '',
          phone: '',
          email: '',
          isMainBranch: false
        });
        fetchData();
      }
    } catch (err) {
      alert(`Error creating branch: ${err.message}`);
    }
  };

  const handleUpdateSchool = async (e) => {
    e.preventDefault();
    if (!activeSchool?._id) return;

    try {
      const res = await api.put(`/superadmin/schools/${activeSchool._id}`, schoolForm);
      if (res.data.success) {
        setShowEditSchoolModal(false);
        fetchData();
      }
    } catch (err) {
      alert(`Error updating school profile: ${err.message}`);
    }
  };

  if (loading) {
    return <LoadingSkeleton lines={8} />;
  }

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
              <Badge variant="primary" size="xs">MP Board Institution</Badge>
              <span className="text-2xs text-slate-500 font-semibold">Madhya Pradesh Board of Secondary Education</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 mt-1 tracking-tight">
              Institutional Settings & Campus Branches
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Career Convent High School Garhi • Profile, MP Board registration, and campus branches
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2.5">
          <Button
            size="sm"
            variant="secondary"
            icon={Edit2}
            onClick={() => setShowEditSchoolModal(true)}
            className="text-xs"
          >
            Edit School Profile
          </Button>
          <Button
            size="sm"
            variant="primary"
            icon={Plus}
            onClick={() => setShowAddBranchModal(true)}
            className="text-xs"
          >
            Add New Campus Branch
          </Button>
        </div>
      </div>

      {/* School Profile Card */}
      {activeSchool && (
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-slate-100 dark:border-slate-800 gap-4">
            <div className="flex items-center space-x-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-brand-600 to-indigo-600 flex items-center justify-center text-white font-extrabold text-xl shadow-lg shadow-brand-500/20">
                DP
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {activeSchool.name}
                </h2>
                <div className="flex items-center space-x-2 mt-1">
                  <span className="text-2xs font-semibold px-2 py-0.5 rounded-md bg-brand-50 dark:bg-brand-950 text-brand-600 dark:text-brand-300 border border-brand-200 dark:border-brand-800">
                    Board: {activeSchool.board}
                  </span>
                  <span className="text-2xs font-mono text-slate-400">
                    Affiliation No: {activeSchool.affiliationNumber}
                  </span>
                  <span className="text-2xs bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 font-semibold px-2 py-0.5 rounded-full">
                    Active
                  </span>
                </div>
              </div>
            </div>

            <div className="text-xs space-y-1 text-slate-500 dark:text-slate-400">
              <div className="flex items-center space-x-2">
                <MapPin className="w-3.5 h-3.5 text-brand-500" />
                <span>{activeSchool.address?.street}, {activeSchool.address?.city}, {activeSchool.address?.state} - {activeSchool.address?.pincode}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Phone className="w-3.5 h-3.5 text-brand-500" />
                <span>{activeSchool.contact?.phone}</span>
                <span className="text-slate-300 dark:text-slate-700">•</span>
                <Mail className="w-3.5 h-3.5 text-brand-500" />
                <span>{activeSchool.contact?.email}</span>
              </div>
            </div>
          </div>

          {/* Academic & System Settings Specs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-850/60 border border-slate-200/80 dark:border-slate-800">
              <p className="text-2xs font-semibold uppercase tracking-wider text-slate-400">Currency</p>
              <p className="text-sm font-bold text-slate-900 dark:text-white mt-1">INR (₹) Indian Rupee</p>
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-850/60 border border-slate-200/80 dark:border-slate-800">
              <p className="text-2xs font-semibold uppercase tracking-wider text-slate-400">Session Cycle</p>
              <p className="text-sm font-bold text-slate-900 dark:text-white mt-1">April 1 to March 31</p>
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-850/60 border border-slate-200/80 dark:border-slate-800">
              <p className="text-2xs font-semibold uppercase tracking-wider text-slate-400">Admission Prefix</p>
              <p className="text-sm font-bold text-slate-900 dark:text-white mt-1">ADM2026-XXXX</p>
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-850/60 border border-slate-200/80 dark:border-slate-800">
              <p className="text-2xs font-semibold uppercase tracking-wider text-slate-400">Online Fee Gateway</p>
              <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400 mt-1">Enabled (UPI / Cards)</p>
            </div>
          </div>
        </div>
      )}

      {/* Campus Branches Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Institutional Campus Branches ({branches.length})
            </h3>
            <p className="text-xs text-slate-400">
              Each campus operates its own timetable, fleet, attendance, and classrooms
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {branches.map((branch) => (
            <div
              key={branch._id}
              className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm relative overflow-hidden"
            >
              {branch.isMainBranch && (
                <div className="absolute top-0 right-0 bg-brand-600 text-white text-2xs font-bold uppercase tracking-wider px-3 py-1 rounded-bl-xl shadow-sm">
                  Primary Headquarters
                </div>
              )}

              <div className="flex items-start space-x-3.5">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-brand-600 dark:text-brand-400 font-extrabold text-base">
                  <Building2 className="w-6 h-6" />
                </div>
                <div className="flex-1 min-w-0 pr-16">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                    {branch.branchName}
                  </h4>
                  <p className="text-2xs font-mono text-slate-400 mt-0.5">
                    Branch Code: {branch.branchCode}
                  </p>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs text-slate-600 dark:text-slate-400">
                <div className="flex items-start space-x-2">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                  <span className="text-2xs">{branch.address}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="text-2xs">{branch.phone}</span>
                  <span className="text-slate-300 dark:text-slate-700">•</span>
                  <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="text-2xs truncate">{branch.email}</span>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between text-2xs pt-3 border-t border-slate-100 dark:border-slate-800">
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center">
                  <CheckCircle2 className="w-3 h-3 mr-1" />
                  Active Operational Campus
                </span>
                <span className="text-slate-500 font-semibold">Class 1 - 10 (MP Board)</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal: Add New Campus Branch */}
      <Modal
        isOpen={showAddBranchModal}
        onClose={() => setShowAddBranchModal(false)}
        title="Add Institutional Campus Branch"
      >
        <form onSubmit={handleCreateBranch} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-2xs mb-1">
              Branch Campus Name *
            </label>
            <input
              type="text"
              required
              value={branchForm.branchName}
              onChange={(e) => setBranchForm({ ...branchForm, branchName: e.target.value })}
              placeholder="e.g. North City Campus (Noida)"
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-2xs mb-1">
                Branch Code *
              </label>
              <input
                type="text"
                required
                value={branchForm.branchCode}
                onChange={(e) => setBranchForm({ ...branchForm, branchCode: e.target.value.toUpperCase() })}
                placeholder="CCHS-GARHI-03"
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500 font-mono"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-2xs mb-1">
                Campus Phone
              </label>
              <input
                type="text"
                value={branchForm.phone}
                onChange={(e) => setBranchForm({ ...branchForm, phone: e.target.value })}
                placeholder="+91 120 4982 0003"
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-2xs mb-1">
              Campus Street Address
            </label>
            <input
              type="text"
              value={branchForm.address}
              onChange={(e) => setBranchForm({ ...branchForm, address: e.target.value })}
              placeholder="Plot 18, Institutional Area, Sector 62, Noida, UP"
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-2xs mb-1">
              Official Email
            </label>
            <input
              type="email"
              value={branchForm.email}
              onChange={(e) => setBranchForm({ ...branchForm, email: e.target.value })}
              placeholder="garhi@careerconvent.edu.in"
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
            />
          </div>

          <div className="flex items-center space-x-2 pt-2">
            <input
              type="checkbox"
              id="isMain"
              checked={branchForm.isMainBranch}
              onChange={(e) => setBranchForm({ ...branchForm, isMainBranch: e.target.checked })}
              className="rounded text-brand-600 focus:ring-brand-500"
            />
            <label htmlFor="isMain" className="text-xs text-slate-700 dark:text-slate-300">
              Set as Central Headquarters Campus
            </label>
          </div>

          <div className="flex justify-end space-x-2 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button variant="secondary" size="sm" onClick={() => setShowAddBranchModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit">
              Provision Branch Campus
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal: Edit School Profile */}
      <Modal
        isOpen={showEditSchoolModal}
        onClose={() => setShowEditSchoolModal(false)}
        title="Edit Educational Institution Profile"
      >
        <form onSubmit={handleUpdateSchool} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-2xs mb-1">
              School Name *
            </label>
            <input
              type="text"
              required
              value={schoolForm.name}
              onChange={(e) => setSchoolForm({ ...schoolForm, name: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-2xs mb-1">
                Board Affiliation
              </label>
              <select
                value={schoolForm.board}
                onChange={(e) => setSchoolForm({ ...schoolForm, board: e.target.value })}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              >
                <option value="MPBSE">MP Board (Madhya Pradesh Board of Secondary Education)</option>
                <option value="State Board">Other State Board</option>
                <option value="IB">International Baccalaureate (IB)</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-2xs mb-1">
                Affiliation Number
              </label>
              <input
                type="text"
                value={schoolForm.affiliationNumber}
                onChange={(e) => setSchoolForm({ ...schoolForm, affiliationNumber: e.target.value })}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500 font-mono"
              />
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button variant="secondary" size="sm" onClick={() => setShowEditSchoolModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit">
              Save School Profile
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default SchoolsManagement;

