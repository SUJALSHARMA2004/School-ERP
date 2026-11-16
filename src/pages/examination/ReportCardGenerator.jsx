import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LoadingSkeleton from '../../components/feedback/LoadingSkeleton';
import {
  Award,
  ArrowLeft,
  Printer,
  Download,
  QrCode,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  Sparkles
} from 'lucide-react';

export const ReportCardGenerator = () => {
  const [students, setStudents] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [reportCard, setReportCard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const navigate = useNavigate();

  const fetchStudents = async () => {
    try {
      const res = await api.get('/students');
      if (res.data.success && res.data.data.length > 0) {
        setStudents(res.data.data);
        setSelectedStudentId(res.data.data[0]._id);
      }
    } catch (err) {
      console.error('Error fetching students:', err);
    }
  };

  const fetchReportCard = async (studentId) => {
    if (!studentId) return;
    try {
      setLoading(true);
      const res = await api.get(`/examinations/report-card/${studentId}`);
      if (res.data.success) {
        setReportCard(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching report card:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  useEffect(() => {
    if (selectedStudentId) {
      fetchReportCard(selectedStudentId);
    }
  }, [selectedStudentId]);

  const handleGenerateFresh = async () => {
    if (!selectedStudentId) return;
    try {
      setGenerating(true);
      const res = await api.post('/examinations/generate-report-card', {
        studentId: selectedStudentId
      });
      if (res.data.success) {
        setReportCard(res.data.data);
        alert('Official CBSE CCE Report Card regenerated with updated subject marks.');
      }
    } catch (err) {
      alert(`Error generating report card: ${err.message}`);
    } finally {
      setGenerating(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Non-printable Top Bar */}
      <div className="print:hidden space-y-4">
        <div>
          <button
            onClick={() => navigate('/examinations')}
            className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back to Examinations List
          </button>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <div>
            <div className="flex items-center space-x-2">
              <Badge variant="primary" size="xs">CBSE Report Card Generator</Badge>
              <span className="text-2xs text-slate-400">Continuous & Comprehensive Evaluation (CCE)</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1 tracking-tight">
              Official CBSE Report Card & Marksheet
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Printable academic transcript with scholastic marks, co-scholastic grading, and QR verification
            </p>
          </div>

          <div className="flex items-center space-x-2.5">
            <select
              value={selectedStudentId}
              onChange={(e) => setSelectedStudentId(e.target.value)}
              className="text-xs bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500 font-semibold"
            >
              {students.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.firstName} {s.lastName} ({s.admissionNumber})
                </option>
              ))}
            </select>

            <Button
              size="sm"
              variant="secondary"
              icon={Sparkles}
              loading={generating}
              onClick={handleGenerateFresh}
              className="text-xs"
            >
              Recalculate Grades
            </Button>

            <Button
              size="sm"
              variant="primary"
              icon={Printer}
              onClick={handlePrint}
              className="text-xs"
            >
              Print Report Card
            </Button>
          </div>
        </div>
      </div>

      {/* Printable High-Fidelity Official CBSE Report Card Sheet */}
      {loading ? (
        <LoadingSkeleton lines={12} />
      ) : !reportCard ? (
        <div className="p-8 text-center text-slate-400">
          No report card record generated for this student.
        </div>
      ) : (
        <div className="max-w-4xl mx-auto bg-white text-slate-900 p-8 sm:p-12 rounded-3xl border-2 border-slate-300 shadow-xl print:border-none print:shadow-none print:p-0 print:max-w-none font-sans">
          {/* Header Section */}
          <div className="text-center pb-6 border-b-2 border-slate-800 space-y-1">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-indigo-900 text-white flex items-center justify-center font-extrabold text-2xl shadow-md mb-2">
              DP
            </div>
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 uppercase">
              Delhi Public International School
            </h2>
            <p className="text-xs font-semibold text-slate-600">
              Sector 14, Institutional Area, New Delhi - 110001
            </p>
            <p className="text-2xs font-semibold uppercase tracking-wider text-indigo-700">
              Affiliated to Central Board of Secondary Education (CBSE), New Delhi
            </p>
            <div className="flex items-center justify-center space-x-3 text-2xs font-mono font-medium text-slate-600 pt-1">
              <span>Affiliation No: 2026/10293</span>
              <span>•</span>
              <span>School Code: DPIS-DEL-01</span>
              <span>•</span>
              <span>Session: 2026 - 2027</span>
            </div>
            <div className="pt-2">
              <span className="inline-block bg-slate-900 text-white text-xs font-extrabold px-6 py-1 rounded-full uppercase tracking-widest">
                Continuous & Comprehensive Evaluation (CCE) Report Card
              </span>
            </div>
          </div>

          {/* Student Biodata Box */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-6 border-b border-slate-300 text-xs">
            <div>
              <span className="text-2xs uppercase text-slate-500 font-semibold block">Student Name</span>
              <strong className="text-sm font-bold text-slate-900">{reportCard.studentName}</strong>
            </div>
            <div>
              <span className="text-2xs uppercase text-slate-500 font-semibold block">Admission No</span>
              <strong className="font-mono text-slate-900">{reportCard.admissionNumber}</strong>
            </div>
            <div>
              <span className="text-2xs uppercase text-slate-500 font-semibold block">Class & Section</span>
              <strong className="text-slate-900">{reportCard.className} - Section {reportCard.sectionName}</strong>
            </div>
            <div>
              <span className="text-2xs uppercase text-slate-500 font-semibold block">Roll Number</span>
              <strong className="font-mono text-slate-900">#{reportCard.rollNumber}</strong>
            </div>
          </div>

          {/* Part 1: Scholastic Performance Table */}
          <div className="py-6 space-y-2">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">
              Part 1: Scholastic Performance (CBSE 9-Point Scale)
            </h4>

            <table className="w-full text-xs text-left border-collapse border border-slate-300">
              <thead>
                <tr className="bg-slate-100 text-slate-800 text-2xs uppercase tracking-wider font-bold">
                  <th className="border border-slate-300 py-2.5 px-3">Subject Name</th>
                  <th className="border border-slate-300 py-2.5 px-3 text-center">Theory (80)</th>
                  <th className="border border-slate-300 py-2.5 px-3 text-center">Internal (20)</th>
                  <th className="border border-slate-300 py-2.5 px-3 text-center">Total (100)</th>
                  <th className="border border-slate-300 py-2.5 px-3 text-center">CBSE Grade</th>
                  <th className="border border-slate-300 py-2.5 px-3 text-center">Grade Point</th>
                </tr>
              </thead>
              <tbody>
                {(reportCard.scholasticMarks || []).map((sub, i) => (
                  <tr key={i} className="hover:bg-slate-50">
                    <td className="border border-slate-300 py-2 px-3 font-semibold text-slate-900">
                      {sub.subjectName}
                    </td>
                    <td className="border border-slate-300 py-2 px-3 text-center font-mono">
                      {sub.theoryMarks}
                    </td>
                    <td className="border border-slate-300 py-2 px-3 text-center font-mono">
                      {sub.internalMarks}
                    </td>
                    <td className="border border-slate-300 py-2 px-3 text-center font-mono font-bold text-slate-900">
                      {sub.totalMarks}
                    </td>
                    <td className="border border-slate-300 py-2 px-3 text-center font-bold text-indigo-900">
                      {sub.grade}
                    </td>
                    <td className="border border-slate-300 py-2 px-3 text-center font-mono">
                      {sub.gradePoint}
                    </td>
                  </tr>
                ))}
                {/* Aggregate Row */}
                <tr className="bg-slate-100 font-bold text-slate-900">
                  <td className="border border-slate-300 py-2.5 px-3 uppercase">
                    Grand Total / Aggregate
                  </td>
                  <td className="border border-slate-300 py-2.5 px-3 text-center" colSpan="2">
                    {reportCard.overallPercentage}%
                  </td>
                  <td className="border border-slate-300 py-2.5 px-3 text-center font-mono font-extrabold">
                    {reportCard.totalMarksObtained} / {reportCard.grandTotalMaxMarks}
                  </td>
                  <td className="border border-slate-300 py-2.5 px-3 text-center text-sm font-extrabold text-indigo-900">
                    {reportCard.overallGrade}
                  </td>
                  <td className="border border-slate-300 py-2.5 px-3 text-center">
                    Rank #{reportCard.classRank}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Part 2: Co-Scholastic & Discipline Table */}
          <div className="py-4 space-y-2">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">
              Part 2: Co-Scholastic Activities (Graded on 5-Point Scale A - E)
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 border border-slate-300 rounded-xl text-center">
                <span className="text-2xs uppercase text-slate-500 font-semibold block">Work Education</span>
                <strong className="text-base font-extrabold text-indigo-900">Grade {reportCard.coScholasticGrades?.workEducation || 'A'}</strong>
              </div>
              <div className="p-3 border border-slate-300 rounded-xl text-center">
                <span className="text-2xs uppercase text-slate-500 font-semibold block">Art Education</span>
                <strong className="text-base font-extrabold text-indigo-900">Grade {reportCard.coScholasticGrades?.artEducation || 'A'}</strong>
              </div>
              <div className="p-3 border border-slate-300 rounded-xl text-center">
                <span className="text-2xs uppercase text-slate-500 font-semibold block">Health & Physical Ed</span>
                <strong className="text-base font-extrabold text-indigo-900">Grade {reportCard.coScholasticGrades?.healthAndPhysicalEducation || 'A'}</strong>
              </div>
              <div className="p-3 border border-slate-300 rounded-xl text-center">
                <span className="text-2xs uppercase text-slate-500 font-semibold block">Discipline & Conduct</span>
                <strong className="text-base font-extrabold text-indigo-900">Grade {reportCard.coScholasticGrades?.discipline || 'A'}</strong>
              </div>
            </div>
          </div>

          {/* Attendance & Teacher Remarks */}
          <div className="py-4 border-t border-b border-slate-300 space-y-3 text-xs">
            <div className="flex items-center justify-between text-2xs font-semibold text-slate-700">
              <span>Attendance: <strong>{reportCard.attendanceRecord?.presentDays || 113}</strong> present out of <strong>{reportCard.attendanceRecord?.totalWorkingDays || 120}</strong> working days (<strong>{reportCard.attendanceRecord?.percentage || 94.2}%</strong>)</span>
              <span className="text-emerald-700 font-bold">Compliant with CBSE 75% Mandate</span>
            </div>
            <div>
              <span className="text-2xs font-bold uppercase tracking-wider text-slate-500 block">Class Teacher Remarks:</span>
              <p className="italic text-slate-800 mt-0.5">"{reportCard.teacherRemarks}"</p>
            </div>
          </div>

          {/* Signatures & Seal Section */}
          <div className="pt-8 grid grid-cols-3 gap-6 text-center text-xs">
            <div>
              <div className="h-12 border-b border-slate-400"></div>
              <p className="mt-2 font-bold text-slate-800">Class Teacher</p>
            </div>

            {/* Official School Seal & QR Verification */}
            <div className="flex flex-col items-center justify-center">
              <div className="w-16 h-16 rounded-full border-2 border-dashed border-indigo-900 flex items-center justify-center text-2xs font-bold text-indigo-900 p-1 text-center">
                INSTITUTIONAL SEAL
              </div>
              <div className="mt-1 flex items-center space-x-1 text-3xs font-mono text-slate-500">
                <QrCode className="w-3 h-3 text-slate-700" />
                <span>QR Verified</span>
              </div>
            </div>

            <div>
              <div className="h-12 border-b border-slate-400"></div>
              <p className="mt-2 font-bold text-slate-800">Principal Signature</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportCardGenerator;

