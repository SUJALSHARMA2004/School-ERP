import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingSkeleton from '../../components/feedback/LoadingSkeleton';
import {
  Award,
  Plus,
  Calendar,
  Clock,
  BookOpen,
  FileText,
  CheckCircle2,
  Lock,
  ArrowRight
} from 'lucide-react';

export const ExamList = () => {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddExamModal, setShowAddExamModal] = useState(false);
  const [showAddSubjectModal, setShowAddSubjectModal] = useState(false);
  const [selectedExamId, setSelectedExamId] = useState(null);
  const navigate = useNavigate();

  // New Exam Form
  const [examForm, setExamForm] = useState({
    examName: '',
    examType: 'Half_Yearly',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 86400000 * 14).toISOString().split('T')[0],
    gradingSystem: 'MPBSE_Standard'
  });

  // Subject Schedule Form
  const [subjectForm, setSubjectForm] = useState({
    subjectName: 'Mathematics Standard',
    subjectCode: 'MATH-041',
    className: 'Class 10',
    examDate: new Date(Date.now() + 86400000 * 5).toISOString().split('T')[0],
    startTime: '09:00',
    endTime: '12:00',
    maxMarksTheory: 80,
    maxMarksPractical: 0,
    maxMarksInternal: 20,
    roomAllocation: 'Hall A, Rooms 301-304'
  });

  const fetchExams = async () => {
    try {
      setLoading(true);
      const res = await api.get('/examinations');
      if (res.data.success) {
        setExams(res.data.data);
        if (res.data.data.length > 0 && !selectedExamId) {
          setSelectedExamId(res.data.data[0]._id);
        }
      }
    } catch (err) {
      console.error('Error fetching exams:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExams();
  }, []);

  const handleCreateExam = async (e) => {
    e.preventDefault();
    if (!examForm.examName) {
      alert('Please provide an examination name.');
      return;
    }

    try {
      const res = await api.post('/examinations', examForm);
      if (res.data.success) {
        setShowAddExamModal(false);
        setExamForm({
          examName: '',
          examType: 'Half_Yearly',
          startDate: new Date().toISOString().split('T')[0],
          endDate: new Date(Date.now() + 86400000 * 14).toISOString().split('T')[0],
          gradingSystem: 'MPBSE_Standard'
        });
        fetchExams();
      }
    } catch (err) {
      alert(`Error creating exam: ${err.message}`);
    }
  };

  const handleAddSubject = async (e) => {
    e.preventDefault();
    if (!selectedExamId) return;

    try {
      const res = await api.post('/examinations/subjects', {
        examId: selectedExamId,
        ...subjectForm
      });
      if (res.data.success) {
        setShowAddSubjectModal(false);
        alert(res.data.message);
      }
    } catch (err) {
      alert(`Error scheduling subject: ${err.message}`);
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
              <Badge variant="primary" size="xs">MP Board Examinations</Badge>
              <span className="text-2xs text-slate-500 font-semibold">MPBSE Evaluation Pattern</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 mt-1 tracking-tight">
              Examinations & Assessment Schedules
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Career Convent High School Garhi • Configure Trimasik, Ardhvarshik, Pre-Board, and Annual MP Board Examinations
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2.5">
          <Button
            size="sm"
            variant="secondary"
            icon={BookOpen}
            onClick={() => navigate('/examinations/marks-entry')}
            className="text-xs"
          >
            Enter Marks Gradebook
          </Button>
          <Button
            size="sm"
            variant="primary"
            icon={Plus}
            onClick={() => setShowAddExamModal(true)}
            className="text-xs"
          >
            Schedule Examination
          </Button>
        </div>
      </div>

      {/* Examinations Cards List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-3">
            <LoadingSkeleton lines={6} />
          </div>
        ) : exams.length === 0 ? (
          <div className="col-span-3 p-8 text-center text-slate-400">
            No examinations scheduled yet.
          </div>
        ) : (
          exams.map((exam) => (
            <div
              key={exam._id}
              className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4 hover:border-brand-500/40 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="text-2xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
                  {exam.examType?.replace('_', ' ')}
                </span>
                <Badge variant={exam.isPublished ? 'success' : 'neutral'} size="xs">
                  {exam.isPublished ? 'Published' : 'Draft Schedule'}
                </Badge>
              </div>

              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {exam.examName}
                </h3>
                <p className="text-2xs font-mono text-slate-400 mt-0.5">
                  Grading Scale: {exam.gradingSystem} (9-Point)
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-850/60 border border-slate-200/80 dark:border-slate-800 text-xs space-y-1.5 text-slate-600 dark:text-slate-400">
                <div className="flex items-center justify-between">
                  <span>Start Date:</span>
                  <span className="font-semibold text-slate-900 dark:text-white">{exam.startDate}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>End Date:</span>
                  <span className="font-semibold text-slate-900 dark:text-white">{exam.endDate}</span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedExamId(exam._id);
                    setShowAddSubjectModal(true);
                  }}
                  className="text-2xs font-bold text-brand-600 dark:text-brand-400 hover:underline flex items-center"
                >
                  <Plus className="w-3 h-3 mr-0.5" />
                  Add Subject Date
                </button>

                <button
                  type="button"
                  onClick={() => navigate('/examinations/report-card')}
                  className="text-2xs font-bold text-slate-700 dark:text-slate-300 hover:text-brand-600 flex items-center"
                >
                  Report Cards
                  <ArrowRight className="w-3 h-3 ml-1" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal: Schedule Examination */}
      <Modal
        isOpen={showAddExamModal}
        onClose={() => setShowAddExamModal(false)}
        title="Schedule Institutional Examination"
      >
        <form onSubmit={handleCreateExam} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-2xs mb-1">
              Examination Name *
            </label>
            <input
              type="text"
              required
              value={examForm.examName}
              onChange={(e) => setExamForm({ ...examForm, examName: e.target.value })}
              placeholder="e.g. MP Board Half-Yearly Examination 2026-27"
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-2xs mb-1">
                Examination Format
              </label>
              <select
                value={examForm.examType}
                onChange={(e) => setExamForm({ ...examForm, examType: e.target.value })}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              >
                <option value="Unit_Test">Trimasik / Unit Test (त्रैमासिक)</option>
                <option value="Half_Yearly">Half-Yearly Examination (अर्धवार्षिक)</option>
                <option value="Pre_Board">Pre-Board Examination (प्री-बोर्ड)</option>
                <option value="Annual">Annual MP Board Exam (वार्षिक परीक्षा)</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-2xs mb-1">
                Grading Standard
              </label>
              <select
                value={examForm.gradingSystem}
                onChange={(e) => setExamForm({ ...examForm, gradingSystem: e.target.value })}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              >
                <option value="MPBSE_Standard">MP Board Standard (A1 to E2 & Division)</option>
                <option value="Percentage">Percentage & Division</option>
                <option value="GPA_10">10-Point GPA Scale</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-2xs mb-1">
                Start Date
              </label>
              <input
                type="date"
                required
                value={examForm.startDate}
                onChange={(e) => setExamForm({ ...examForm, startDate: e.target.value })}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-2xs mb-1">
                End Date
              </label>
              <input
                type="date"
                required
                value={examForm.endDate}
                onChange={(e) => setExamForm({ ...examForm, endDate: e.target.value })}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              />
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button variant="secondary" size="sm" onClick={() => setShowAddExamModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit">
              Provision Exam Schedule
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal: Add Subject to Datesheet */}
      <Modal
        isOpen={showAddSubjectModal}
        onClose={() => setShowAddSubjectModal(false)}
        title="Schedule Subject on Examination Datesheet"
      >
        <form onSubmit={handleAddSubject} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-2xs mb-1">
                Subject Name
              </label>
              <select
                value={subjectForm.subjectName}
                onChange={(e) => setSubjectForm({ ...subjectForm, subjectName: e.target.value })}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              >
                <option value="Mathematics Standard">Mathematics Standard (041)</option>
                <option value="Science Standard">Science & Technology (086)</option>
                <option value="English Communicative">English Communicative (101)</option>
                <option value="Social Science">Social Science (087)</option>
                <option value="Information Technology">Information Technology (402)</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-2xs mb-1">
                Target Class
              </label>
              <input
                type="text"
                value={subjectForm.className}
                onChange={(e) => setSubjectForm({ ...subjectForm, className: e.target.value })}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-2xs mb-1">
                Exam Date
              </label>
              <input
                type="date"
                required
                value={subjectForm.examDate}
                onChange={(e) => setSubjectForm({ ...subjectForm, examDate: e.target.value })}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-2xs mb-1">
                Theory Max
              </label>
              <input
                type="number"
                value={subjectForm.maxMarksTheory}
                onChange={(e) => setSubjectForm({ ...subjectForm, maxMarksTheory: e.target.value })}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-2xs mb-1">
                Internal Max
              </label>
              <input
                type="number"
                value={subjectForm.maxMarksInternal}
                onChange={(e) => setSubjectForm({ ...subjectForm, maxMarksInternal: e.target.value })}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-2xs mb-1">
              Examination Room / Hall Allocation
            </label>
            <input
              type="text"
              value={subjectForm.roomAllocation}
              onChange={(e) => setSubjectForm({ ...subjectForm, roomAllocation: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
            />
          </div>

          <div className="flex justify-end space-x-2 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button variant="secondary" size="sm" onClick={() => setShowAddSubjectModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit">
              Save on Datesheet
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ExamList;

