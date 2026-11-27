import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LoadingSkeleton from '../../components/feedback/LoadingSkeleton';
import {
  Award,
  ArrowLeft,
  Save,
  CheckCircle2,
  Lock,
  BookOpen,
  Calculator,
  AlertCircle
} from 'lucide-react';

// MP Board (MPBSE) Grading Scale Helper
const calculateMpBoardGrade = (pct) => {
  const p = Math.round(pct);
  if (p >= 91) return { grade: 'A1', point: 10.0, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60' };
  if (p >= 81) return { grade: 'A2', point: 9.0, color: 'text-teal-600 bg-teal-50 dark:bg-teal-950/60' };
  if (p >= 71) return { grade: 'B1', point: 8.0, color: 'text-sky-600 bg-sky-50 dark:bg-sky-950/60' };
  if (p >= 61) return { grade: 'B2', point: 7.0, color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/60' };
  if (p >= 51) return { grade: 'C1', point: 6.0, color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/60' };
  if (p >= 41) return { grade: 'C2', point: 5.0, color: 'text-orange-600 bg-orange-50 dark:bg-orange-950/60' };
  if (p >= 33) return { grade: 'D', point: 4.0, color: 'text-purple-600 bg-purple-50 dark:bg-purple-950/60' };
  return { grade: 'E1', point: 0.0, color: 'text-rose-600 bg-rose-50 dark:bg-rose-950/60' };
};

export const MarksEntry = () => {
  const [exams, setExams] = useState([]);
  const [selectedExamId, setSelectedExamId] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('Mathematics Standard');
  const [sheet, setSheet] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  const fetchExams = async () => {
    try {
      const res = await api.get('/examinations');
      if (res.data.success && res.data.data.length > 0) {
        setExams(res.data.data);
        setSelectedExamId(res.data.data[0]._id);
      }
    } catch (err) {
      console.error('Error fetching exams:', err);
    }
  };

  const fetchSheet = async () => {
    if (!selectedExamId) return;
    try {
      setLoading(true);
      const res = await api.get('/examinations/marks-sheet', {
        params: { examId: selectedExamId, subjectName: selectedSubject }
      });
      if (res.data.success) {
        setSheet(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching marks sheet:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExams();
  }, []);

  useEffect(() => {
    if (selectedExamId) {
      fetchSheet();
    }
  }, [selectedExamId, selectedSubject]);

  const handleScoreChange = (studentId, field, value) => {
    const val = Number(value) || 0;
    const updated = sheet.map((item) => {
      if (item.studentId === studentId) {
        const theory = field === 'theoryMarks' ? Math.min(80, val) : item.theoryMarks;
        const practical = field === 'practicalMarks' ? Math.min(20, val) : item.practicalMarks;
        const internal = field === 'internalMarks' ? Math.min(20, val) : item.internalMarks;
        const total = theory + practical + internal;
        const pct = (total / 100) * 100;
        const gradeInfo = calculateMpBoardGrade(pct);

        return {
          ...item,
          [field]: field === 'theoryMarks' ? theory : field === 'internalMarks' ? internal : practical,
          totalMarks: total,
          percentage: pct,
          grade: gradeInfo.grade,
          gradePoint: gradeInfo.point
        };
      }
      return item;
    });
    setSheet(updated);
  };

  const handleRemarksChange = (studentId, text) => {
    const updated = sheet.map((item) => {
      if (item.studentId === studentId) {
        return { ...item, remarks: text };
      }
      return item;
    });
    setSheet(updated);
  };

  const handleSaveMarks = async () => {
    try {
      setSaving(true);
      const res = await api.post('/examinations/save-marks', {
        examId: selectedExamId,
        subjectName: selectedSubject,
        entries: sheet.map((s) => ({
          studentId: s.studentId,
          studentName: s.studentName,
          rollNumber: s.rollNumber,
          theoryMarks: s.theoryMarks,
          practicalMarks: s.practicalMarks,
          internalMarks: s.internalMarks,
          remarks: s.remarks
        }))
      });
      if (res.data.success) {
        alert(res.data.message);
        fetchSheet();
      }
    } catch (err) {
      alert(`Error saving marks: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Return Button */}
      <div>
        <button
          onClick={() => navigate('/examinations')}
          className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back to Examinations List
        </button>
      </div>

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
              <Badge variant="primary" size="xs">Teacher Gradebook</Badge>
              <span className="text-2xs text-slate-500 font-semibold">MP Board Grading Scale</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 mt-1 tracking-tight">
              Marks Entry & Automatic Grade Computation
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Career Convent High School Garhi • Theory (80) + Internal Assessment (20) with instant total, percentage, and MP Board grade
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2.5">
          <Button
            size="sm"
            variant="primary"
            icon={Save}
            loading={saving}
            onClick={handleSaveMarks}
            className="text-xs"
          >
            Save & Compute Gradebook
          </Button>
        </div>
      </div>

      {/* Selectors Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label className="block text-2xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
              Select Examination
            </label>
            <select
              value={selectedExamId}
              onChange={(e) => setSelectedExamId(e.target.value)}
              className="text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500 font-medium"
            >
              {exams.map((ex) => (
                <option key={ex._id} value={ex._id}>
                  {ex.examName} ({ex.gradingSystem})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-2xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
              Subject
            </label>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500 font-medium"
            >
              <option value="Mathematics Standard">Mathematics Standard (041)</option>
              <option value="Science Standard">Science & Technology (086)</option>
              <option value="English Communicative">English Communicative (101)</option>
              <option value="Social Science">Social Science (087)</option>
              <option value="Information Technology">Information Technology (402)</option>
            </select>
          </div>
        </div>

        <div className="flex items-center space-x-3 text-2xs">
          <span className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium">
            Theory Max: <strong className="text-slate-900 dark:text-white">80</strong>
          </span>
          <span className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium">
            Internal Max: <strong className="text-slate-900 dark:text-white">20</strong>
          </span>
          <span className="px-2.5 py-1 rounded-md bg-brand-50 dark:bg-brand-950 text-brand-700 dark:text-brand-300 font-bold">
            Grand Total: 100
          </span>
        </div>
      </div>

      {/* Gradebook Entry Table */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600 dark:text-slate-400">
            <thead className="bg-slate-50 dark:bg-slate-850/80 text-2xs uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 font-semibold">
              <tr>
                <th className="py-3.5 px-4">Roll</th>
                <th className="py-3.5 px-4">Student Name</th>
                <th className="py-3.5 px-4">Theory (80)</th>
                <th className="py-3.5 px-4">Internal (20)</th>
                <th className="py-3.5 px-4">Total (100)</th>
                <th className="py-3.5 px-4">Percentage</th>
                <th className="py-3.5 px-4">MPBSE Grade</th>
                <th className="py-3.5 px-4">Teacher Remark</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan="8" className="p-8 text-center">
                    <LoadingSkeleton lines={4} />
                  </td>
                </tr>
              ) : sheet.length === 0 ? (
                <tr>
                  <td colSpan="8" className="p-8 text-center text-slate-400">
                    No students loaded for this examination sheet.
                  </td>
                </tr>
              ) : (
                sheet.map((item) => {
                  const gradeInfo = calculateMpBoardGrade(item.percentage);

                  return (
                    <tr key={item.studentId} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/30 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-slate-900 dark:text-white">
                        #{item.rollNumber}
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">
                        {item.studentName}
                        <span className="block text-2xs font-mono text-slate-400">{item.admissionNumber}</span>
                      </td>
                      <td className="py-3 px-4">
                        <input
                          type="number"
                          min="0"
                          max="80"
                          value={item.theoryMarks}
                          onChange={(e) => handleScoreChange(item.studentId, 'theoryMarks', e.target.value)}
                          className="w-16 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-2 py-1 text-xs font-mono font-bold text-slate-900 dark:text-white focus:outline-none focus:border-brand-500 text-center"
                        />
                      </td>
                      <td className="py-3 px-4">
                        <input
                          type="number"
                          min="0"
                          max="20"
                          value={item.internalMarks}
                          onChange={(e) => handleScoreChange(item.studentId, 'internalMarks', e.target.value)}
                          className="w-16 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-2 py-1 text-xs font-mono font-bold text-slate-900 dark:text-white focus:outline-none focus:border-brand-500 text-center"
                        />
                      </td>
                      <td className="py-3 px-4 font-mono font-extrabold text-slate-900 dark:text-white">
                        {item.totalMarks} / 100
                      </td>
                      <td className="py-3 px-4 font-mono font-semibold text-slate-700 dark:text-slate-300">
                        {item.percentage}%
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-2xs font-bold border border-current ${gradeInfo.color}`}>
                          {item.grade} ({item.gradePoint})
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <input
                          type="text"
                          value={item.remarks || ''}
                          onChange={(e) => handleRemarksChange(item.studentId, e.target.value)}
                          placeholder="Teacher remark..."
                          className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1 text-2xs text-slate-800 dark:text-slate-200 focus:outline-none focus:border-brand-500"
                        />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default MarksEntry;

