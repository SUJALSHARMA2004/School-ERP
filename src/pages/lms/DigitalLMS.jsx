import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingSkeleton from '../../components/feedback/LoadingSkeleton';
import {
  BookOpen,
  PlusCircle,
  Search,
  Calendar,
  Clock,
  CheckCircle,
  FileText,
  Download,
  Users,
  Award,
  Sparkles,
  ExternalLink,
  Check
} from 'lucide-react';

export const DigitalLMS = () => {
  const [activeTab, setActiveTab] = useState('homework');
  const [homeworkList, setHomeworkList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedClass, setSelectedClass] = useState('all');

  // Modals
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showSubmissionsModal, setShowSubmissionsModal] = useState(false);
  const [selectedHomework, setSelectedHomework] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [submissionsLoading, setSubmissionsLoading] = useState(false);

  // Evaluation state
  const [evaluatingSub, setEvaluatingSub] = useState(null);
  const [evalMarks, setEvalMarks] = useState('');
  const [evalRemarks, setEvalRemarks] = useState('');

  // Form states
  const [submitting, setSubmitting] = useState(false);
  const [actionSuccess, setActionSuccess] = useState('');

  const [createForm, setCreateForm] = useState({
    className: 'Class 10',
    sectionName: 'A',
    subjectName: 'Science (Physics)',
    title: '',
    description: '',
    dueDate: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
    maxMarks: 20
  });

  const fetchHomework = async () => {
    try {
      setLoading(true);
      const res = await api.get('/academics/homework', {
        params: { className: selectedClass, search }
      });
      if (res.data.success) {
        setHomeworkList(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching homework:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHomework();
  }, [selectedClass, search]);

  const handleCreateHomework = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const res = await api.post('/academics/homework', createForm);
      if (res.data.success) {
        setActionSuccess(res.data.message);
        setShowCreateModal(false);
        setCreateForm({
          className: 'Class 10',
          sectionName: 'A',
          subjectName: 'Science (Physics)',
          title: '',
          description: '',
          dueDate: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
          maxMarks: 20
        });
        fetchHomework();
        setTimeout(() => setActionSuccess(''), 4000);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error creating homework');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenSubmissions = async (hw) => {
    setSelectedHomework(hw);
    setShowSubmissionsModal(true);
    try {
      setSubmissionsLoading(true);
      const res = await api.get(`/academics/homework/${hw._id}/submissions`);
      if (res.data.success) {
        setSubmissions(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching submissions:', err);
    } finally {
      setSubmissionsLoading(false);
    }
  };

  const handleEvaluate = async (subId) => {
    try {
      const res = await api.post(`/academics/homework/submissions/${subId}/evaluate`, {
        marksObtained: Number(evalMarks),
        teacherRemarks: evalRemarks
      });
      if (res.data.success) {
        setActionSuccess(`Submission evaluated: ${evalMarks}/${selectedHomework?.maxMarks}`);
        setEvaluatingSub(null);
        // Refresh submissions
        const subRes = await api.get(`/academics/homework/${selectedHomework._id}/submissions`);
        if (subRes.data.success) {
          setSubmissions(subRes.data.data);
        }
        setTimeout(() => setActionSuccess(''), 4000);
      }
    } catch (err) {
      alert('Error evaluating submission.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200/90 shadow-sm">
        <div className="flex items-center space-x-3.5">
          <img
            src="/assets/school-logo.png"
            alt="School Logo"
            className="w-12 h-12 object-contain rounded-2xl bg-white p-1 border border-slate-200 shadow-xs flex-shrink-0"
          />
          <div>
            <div className="flex items-center space-x-2 text-brand-700 text-xs font-bold uppercase tracking-wider mb-0.5">
              <BookOpen className="w-4 h-4" />
              <span>MP Board (MPBSE) Digital LMS</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Digital Homework, Submissions & Study Vault
            </h1>
            <p className="text-xs text-slate-500 mt-0.5 font-medium">
              Career Convent High School Garhi • Online homework assignments, student submissions, evaluation rubrics, and MP Board syllabus resources.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="primary"
            icon={PlusCircle}
            onClick={() => setShowCreateModal(true)}
            size="sm"
            className="shadow-sm font-bold text-xs"
          >
            Assign New Homework
          </Button>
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

      {/* Tabs */}
      <div className="border-b border-slate-800 flex items-center space-x-6 text-sm font-semibold">
        <button
          onClick={() => setActiveTab('homework')}
          className={`pb-3 transition-colors border-b-2 flex items-center space-x-2 ${
            activeTab === 'homework'
              ? 'border-emerald-500 text-emerald-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Active Homework ({homeworkList.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('notes')}
          className={`pb-3 transition-colors border-b-2 flex items-center space-x-2 ${
            activeTab === 'notes'
              ? 'border-emerald-500 text-emerald-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>MP Board Syllabus Study Materials & State Textbooks</span>
        </button>
      </div>

      {activeTab === 'homework' && (
        <div className="space-y-4">
          {/* Filters & Search */}
          <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center space-x-2 w-full md:w-auto">
              {['all', 'Class 10', 'Class 9', 'Class 8'].map((c) => (
                <button
                  key={c}
                  onClick={() => setSelectedClass(c)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    selectedClass === c
                      ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-500/20'
                      : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  {c === 'all' ? 'All Classes' : c}
                </button>
              ))}
            </div>

            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search homework title, subject..."
                className="w-full bg-slate-950 border border-slate-700/80 rounded-lg pl-9 pr-4 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Homework Cards Grid */}
          {loading ? (
            <div className="p-8 space-y-3">
              <LoadingSkeleton className="h-6 w-1/3" />
              <LoadingSkeleton className="h-20 w-full" />
              <LoadingSkeleton className="h-20 w-full" />
            </div>
          ) : homeworkList.length === 0 ? (
            <div className="bg-slate-900/90 border border-slate-800 p-12 rounded-xl text-center space-y-3">
              <BookOpen className="w-12 h-12 text-slate-600 mx-auto" />
              <h3 className="text-base font-semibold text-white">No Homework Assigned</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                No active homework matches your filter. Click 'Assign New Homework' to create tasks for your classes.
              </p>
              <Button
                variant="outline"
                size="sm"
                icon={PlusCircle}
                onClick={() => setShowCreateModal(true)}
              >
                Assign Homework
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {homeworkList.map((hw) => (
                <div
                  key={hw._id}
                  className="bg-slate-900/90 border border-slate-800 p-5 rounded-2xl shadow-sm space-y-4 hover:border-slate-700 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-2xs font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                      {hw.subjectName}
                    </span>
                    <span className="text-2xs font-mono font-bold text-slate-300">
                      Max: {hw.maxMarks} M
                    </span>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-white line-clamp-1">{hw.title}</h3>
                    <p className="text-xs text-slate-400 mt-1 line-clamp-2">{hw.description}</p>
                  </div>

                  <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800/80 space-y-1.5 text-xs text-slate-400">
                    <div className="flex justify-between">
                      <span>Target:</span>
                      <span className="text-white font-medium">{hw.className} ({hw.sectionName})</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Faculty:</span>
                      <span className="text-slate-300">{hw.teacherName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Due Date:</span>
                      <span className="text-amber-400 font-semibold">{hw.dueDate}</span>
                    </div>
                  </div>

                  <div className="pt-2 flex items-center justify-between border-t border-slate-800">
                    <div className="flex items-center space-x-1.5 text-xs font-medium text-slate-400">
                      <Users className="w-3.5 h-3.5 text-blue-400" />
                      <span>{hw.submissionCount || 1} Submissions</span>
                    </div>

                    <button
                      onClick={() => handleOpenSubmissions(hw)}
                      className="px-3 py-1 text-xs font-semibold rounded-lg bg-slate-800 text-slate-200 hover:bg-emerald-600 hover:text-white transition-all flex items-center space-x-1"
                    >
                      <span>Review & Grade</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* MP Board Study Materials Tab */}
      {activeTab === 'notes' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { title: 'NCERT Class 10 Science: Light Reflection & Refraction Complete Notes', subject: 'Physics', pages: '28 Pages PDF', downloads: 142 },
            { title: 'Quadratic Equations & Arithmetic Progressions Formula Sheet', subject: 'Mathematics', pages: '14 Pages PDF', downloads: 188 },
            { title: 'The Rise of Nationalism in Europe Chapter Mindmap & Q&A', subject: 'Social Science', pages: '19 Pages PDF', downloads: 110 },
            { title: 'Chemical Reactions & Equations Balancing Practice Worksheet', subject: 'Chemistry', pages: '12 Pages PDF', downloads: 165 },
            { title: 'First Flight: Two Stories about Flying Grammar Analysis', subject: 'English Language', pages: '16 Pages PDF', downloads: 95 },
            { title: 'Computer Applications: HTML, CSS & Cyber Ethics Guide', subject: 'IT Code 402', pages: '32 Pages PDF', downloads: 120 }
          ].map((note, idx) => (
            <div key={idx} className="bg-slate-900/90 border border-slate-800 p-5 rounded-2xl shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <Badge variant="purple">{note.subject}</Badge>
                <span className="text-2xs text-slate-400 font-mono">{note.pages}</span>
              </div>
              <h4 className="text-sm font-bold text-white line-clamp-2">{note.title}</h4>
              <p className="text-xs text-slate-400">Verified MP Board (MPBSE) / NCERT curriculum revision material prepared by Senior Faculty.</p>
              <div className="pt-3 border-t border-slate-800 flex justify-between items-center text-xs">
                <span className="text-2xs text-slate-500">{note.downloads} Student Downloads</span>
                <button
                  onClick={() => alert(`Downloading verified MP Board (MPBSE) syllabus material: ${note.title}`)}
                  className="px-2.5 py-1 rounded-lg bg-purple-600/20 text-purple-300 hover:bg-purple-600 hover:text-white transition-colors flex items-center space-x-1 text-2xs font-semibold"
                >
                  <Download className="w-3 h-3" />
                  <span>Download PDF</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL 1: Assign Homework */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Assign Digital Homework & Tasks"
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleCreateHomework} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Target Class *
              </label>
              <select
                value={createForm.className}
                onChange={(e) => setCreateForm({ ...createForm, className: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 font-medium"
              >
                <option value="Class 10">Class 10</option>
                <option value="Class 9">Class 9</option>
                <option value="Class 8">Class 8</option>
                <option value="Class 7">Class 7</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Section *
              </label>
              <select
                value={createForm.sectionName}
                onChange={(e) => setCreateForm({ ...createForm, sectionName: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 font-medium"
              >
                <option value="A">Section A</option>
                <option value="B">Section B</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Subject Name *
            </label>
            <input
              type="text"
              required
              value={createForm.subjectName}
              onChange={(e) => setCreateForm({ ...createForm, subjectName: e.target.value })}
              placeholder="e.g. Science (Physics)"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Homework Title *
            </label>
            <input
              type="text"
              required
              value={createForm.title}
              onChange={(e) => setCreateForm({ ...createForm, title: e.target.value })}
              placeholder="e.g. Spherical Mirrors Ray Diagram Problem Set"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Instructions & Questions *
            </label>
            <textarea
              rows={3}
              required
              value={createForm.description}
              onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })}
              placeholder="Describe tasks, required derivations, diagrams, and formatting guidelines..."
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Submission Due Date *
              </label>
              <input
                type="date"
                required
                value={createForm.dueDate}
                onChange={(e) => setCreateForm({ ...createForm, dueDate: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Maximum Evaluation Marks *
              </label>
              <input
                type="number"
                required
                min="5"
                max="100"
                value={createForm.maxMarks}
                onChange={(e) => setCreateForm({ ...createForm, maxMarks: Number(e.target.value) })}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 font-mono font-bold"
              />
            </div>
          </div>

          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowCreateModal(false)}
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
              Assign to Class
            </Button>
          </div>
        </form>
      </Modal>

      {/* MODAL 2: Review & Grade Submissions */}
      <Modal
        isOpen={showSubmissionsModal}
        onClose={() => setShowSubmissionsModal(false)}
        title={`Student Submissions: ${selectedHomework?.title} (${selectedHomework?.className})`}
        maxWidth="max-w-2xl"
      >
        {submissionsLoading ? (
          <div className="p-8 space-y-3">
            <LoadingSkeleton className="h-6 w-1/3" />
            <LoadingSkeleton className="h-16 w-full" />
            <LoadingSkeleton className="h-16 w-full" />
          </div>
        ) : submissions.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-xs">
            No student submissions received yet for this homework assignment.
          </div>
        ) : (
          <div className="space-y-4">
            <div className="divide-y divide-slate-800">
              {submissions.map((sub) => (
                <div key={sub._id} className="py-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-white">{sub.studentName}</h4>
                      <p className="text-2xs text-slate-400 font-mono">Admission: {sub.admissionNumber} • Submitted: {new Date(sub.submissionDate).toLocaleDateString()}</p>
                    </div>

                    <div>
                      {sub.evaluationStatus === 'Evaluated' ? (
                        <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-mono font-bold">
                          <Check className="w-3 h-3" />
                          <span>{sub.marksObtained} / {selectedHomework?.maxMarks} M</span>
                        </span>
                      ) : (
                        <button
                          onClick={() => {
                            setEvaluatingSub(sub._id);
                            setEvalMarks(String(selectedHomework?.maxMarks - 2));
                            setEvalRemarks('Well structured derivations and clean work.');
                          }}
                          className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white hover:bg-emerald-500 text-xs font-semibold"
                        >
                          Grade Solution
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                    "{sub.submissionText || 'Completed questions with step-by-step calculations.'}"
                  </p>

                  {/* Grading Inline Form */}
                  {evaluatingSub === sub._id && (
                    <div className="p-3 bg-emerald-950/30 border border-emerald-800/50 rounded-xl space-y-3 mt-2">
                      <div className="flex items-center space-x-3">
                        <div className="w-32">
                          <label className="text-3xs font-semibold text-emerald-300 block mb-1">
                            Marks (Max {selectedHomework?.maxMarks})
                          </label>
                          <input
                            type="number"
                            max={selectedHomework?.maxMarks}
                            value={evalMarks}
                            onChange={(e) => setEvalMarks(e.target.value)}
                            className="w-full bg-slate-950 border border-emerald-700 rounded-lg px-2 py-1 text-xs text-white font-mono font-bold"
                          />
                        </div>
                        <div className="flex-1">
                          <label className="text-3xs font-semibold text-emerald-300 block mb-1">
                            Teacher Feedback Remarks
                          </label>
                          <input
                            type="text"
                            value={evalRemarks}
                            onChange={(e) => setEvalRemarks(e.target.value)}
                            className="w-full bg-slate-950 border border-emerald-700 rounded-lg px-2 py-1 text-xs text-white"
                          />
                        </div>
                      </div>

                      <div className="flex justify-end space-x-2">
                        <Button
                          size="xs"
                          variant="outline"
                          onClick={() => setEvaluatingSub(null)}
                        >
                          Cancel
                        </Button>
                        <Button
                          size="xs"
                          variant="primary"
                          className="bg-emerald-600 hover:bg-emerald-500"
                          onClick={() => handleEvaluate(sub._id)}
                        >
                          Submit Grade
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-800 flex justify-end">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowSubmissionsModal(false)}
              >
                Done
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default DigitalLMS;

