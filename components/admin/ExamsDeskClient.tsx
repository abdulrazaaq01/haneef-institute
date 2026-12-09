'use client';

import { useState } from 'react';
import QuizExamBuilder, {
  type ExamRecord,
  type ExamQuestionRecord,
  type ExamAttemptRecord,
} from '@/components/admin/QuizExamBuilder';
import ResultsGradingPanel from '@/components/admin/ResultsGradingPanel';
import CollapsibleSection from '@/components/ui/CollapsibleSection';
import type { MemberOption } from '@/components/admin/SecretaryDocumentsPanel';
import type { CourseItem, ResultRow } from '@/components/portal/StudentResultsClient';

const INITIAL_EXAMS = [
  {
    id: 'EXAM-001',
    candidateName: 'Ibrahim Dan-Azumi',
    course: 'Classical Arabic Poetry',
    score: '88%',
    status: 'Passed',
  },
  {
    id: 'EXAM-002',
    candidateName: 'Zainab Aliyu',
    course: 'Next.js Full-Stack Architecture',
    score: '94%',
    status: 'Passed',
  },
  {
    id: 'EXAM-003',
    candidateName: 'Farouk Lawal',
    course: 'Arabic Syntax & Morphology',
    score: 'Pending',
    status: 'Under Review',
  },
];

export default function ExamsDeskClient({
  students,
  courses,
  existingResults,
  exams = [],
  questions = [],
  attempts = [],
  graderId,
}: {
  students: MemberOption[];
  courses: CourseItem[];
  existingResults: (ResultRow & { student_id?: string })[];
  exams?: ExamRecord[];
  questions?: ExamQuestionRecord[];
  attempts?: ExamAttemptRecord[];
  graderId: string;
}) {
  const studentMap: Record<string, string> = {};
  students.forEach((s) => {
    studentMap[s.id] = s.full_name || s.email || s.id.slice(0, 8);
  });

  const normalizedResults: (ResultRow & { student_id: string })[] = existingResults.map((r) => ({
    ...r,
    student_id: r.student_id ?? '',
  }));

  const [examsList, setExamsList] = useState(INITIAL_EXAMS);
  const [candidateName, setCandidateName] = useState('');
  const [courseName, setCourseName] = useState('Classical Arabic Poetry');

  const handleAddAssessment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!candidateName.trim()) return;

    const newAssessment = {
      id: `EXAM-00${examsList.length + 1}`,
      candidateName,
      course: courseName,
      score: 'Pending',
      status: 'Under Review',
    };

    setExamsList([newAssessment, ...examsList]);
    setCandidateName('');
  };

  return (
    <div className="bg-slate-50 min-h-[calc(100vh-4rem)] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Desk Header */}
        <div className="bg-[#661275] text-white p-8 sm:p-10 rounded-3xl shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <span className="inline-block px-3 py-1 bg-[#d4aa04] text-[#661275] text-xs font-bold rounded-full uppercase tracking-wider mb-2">
              Exams Desk
            </span>
            <h1 className="text-3xl font-bold">Assessments &amp; Candidate Evaluation</h1>
            <p className="text-purple-200 text-sm mt-1">
              Build timed CBT tests, review scores, manage qualifications, and sync results to students.
            </p>
          </div>
          <div className="bg-white/10 px-4 py-2 rounded-xl border border-white/20 text-xs font-semibold">
            Status: <span className="text-[#d4aa04]">Exams Active</span>
          </div>
        </div>

        {/* Collapsible 1: Quizboot CBT Exam Builder & Question Bank */}
        <CollapsibleSection
          title="Quizboot CBT Exam Builder & Question Bank"
          subtitle="Create timed MCQ and True/False exams, import .xlsx sheets, publish to students, and view live attempts."
          badge="CBT Engine"
          defaultOpen={true}
        >
          <QuizExamBuilder
            courses={courses}
            initialExams={exams}
            initialQuestions={questions}
            initialAttempts={attempts}
            studentMap={studentMap}
            userId={graderId}
          />
        </CollapsibleSection>

        {/* Collapsible 2: Candidate Test Registration & Evaluation Log */}
        <CollapsibleSection
          title="Candidate Evaluation Rosters"
          subtitle="Register individual candidate tests and review evaluation statuses."
          badge={`${examsList.length} Records`}
          defaultOpen={false}
        >
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-2">
            {/* Register Assessment Form */}
            <div className="bg-slate-50/70 p-6 rounded-2xl border border-gray-100 space-y-4">
              <h3 className="text-base font-bold text-[#661275]">Register Candidate Test</h3>
              <form onSubmit={handleAddAssessment} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Candidate Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={candidateName}
                    onChange={(e) => setCandidateName(e.target.value)}
                    placeholder="e.g. Sani Bello"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#661275]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Course Module
                  </label>
                  <select
                    value={courseName}
                    onChange={(e) => setCourseName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#661275]"
                  >
                    <option value="Classical Arabic Poetry">Classical Arabic Poetry</option>
                    <option value="Next.js Full-Stack Architecture">Next.js Full-Stack Architecture</option>
                    <option value="Arabic Syntax &amp; Morphology">Arabic Syntax &amp; Morphology</option>
                    <option value="Graphic Layout &amp; Design">Graphic Layout &amp; Design</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#661275] hover:bg-[#520e5e] text-white font-bold text-sm py-3 rounded-xl shadow transition"
                >
                  Log Assessment Record
                </button>
              </form>
            </div>

            {/* Assessment Log Table */}
            <div className="lg:col-span-2 bg-white p-4 rounded-2xl border border-gray-100 space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-base font-bold text-[#661275]">Evaluations</h3>
                <span className="text-xs text-gray-500 font-semibold">Total: {examsList.length}</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-gray-100 text-xs text-gray-400 uppercase tracking-wider">
                      <th className="pb-3">Exam ID</th>
                      <th className="pb-3">Candidate</th>
                      <th className="pb-3">Course</th>
                      <th className="pb-3">Score</th>
                      <th className="pb-3 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {examsList.map((exam) => (
                      <tr key={exam.id} className="hover:bg-slate-50 transition">
                        <td className="py-3 font-mono text-xs font-bold text-[#661275]">{exam.id}</td>
                        <td className="py-3 font-semibold text-gray-800">{exam.candidateName}</td>
                        <td className="py-3 text-gray-600 text-xs">{exam.course}</td>
                        <td className="py-3 text-gray-700 font-bold text-xs">{exam.score}</td>
                        <td className="py-3 text-right">
                          <span
                            className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${
                              exam.status === 'Passed'
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-amber-50 text-amber-700'
                            }`}
                          >
                            {exam.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </CollapsibleSection>

        {/* Collapsible 3: Live Student Grades & Assessment Remarks */}
        <CollapsibleSection
          title="Student Grades & Portal Remarks"
          subtitle="Publish or update final course scores and remarks synced to student portals."
          badge="Portal Sync"
          defaultOpen={false}
        >
          <ResultsGradingPanel
            students={students}
            courses={courses}
            existingResults={normalizedResults}
            graderId={graderId}
          />
        </CollapsibleSection>
      </div>
    </div>
  );
}