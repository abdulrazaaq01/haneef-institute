'use client';

import { useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import type {
  ExamRecord,
  ExamQuestionRecord,
  ExamAttemptRecord,
} from '@/components/admin/QuizExamBuilder';

function computeLetterGrade(pct: number): string {
  if (pct >= 80) return 'A';
  if (pct >= 70) return 'B';
  if (pct >= 60) return 'C';
  if (pct >= 50) return 'D';
  return 'F';
}

export default function StudentExamsPanel({
  studentId,
  exams,
  questions,
  attempts: initialAttempts,
  courseTitles,
}: {
  studentId: string;
  exams: ExamRecord[];
  questions: ExamQuestionRecord[];
  attempts: ExamAttemptRecord[];
  courseTitles: Record<string, string>;
}) {
  const supabase = createClient();
  const router = useRouter();

  const [attempts, setAttempts] = useState<ExamAttemptRecord[]>(initialAttempts);
  const [activeExam, setActiveExam] = useState<ExamRecord | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, 'A' | 'B' | 'C' | 'D'>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [lastResult, setLastResult] = useState<ExamAttemptRecord | null>(null);

  const examQuestions = activeExam
    ? questions.filter((q) => q.exam_id === activeExam.id)
    : [];

  const startExam = (exam: ExamRecord) => {
    setActiveExam(exam);
    setCurrentIndex(0);
    setAnswers({});
    setSecondsLeft(exam.duration_minutes * 60);
    setLastResult(null);
  };

  const handleSubmitExam = useCallback(async () => {
    if (!activeExam || submitting) return;
    setSubmitting(true);

    const qs = questions.filter((q) => q.exam_id === activeExam.id);
    let scorePoints = 0;
    let totalPoints = 0;

    qs.forEach((q) => {
      const pts = Number(q.points || 1);
      totalPoints += pts;
      if (answers[q.id] === q.correct_option) {
        scorePoints += pts;
      }
    });

    const percentage = totalPoints > 0 ? Math.round((scorePoints / totalPoints) * 1000) / 10 : 0;
    const passed = percentage >= activeExam.pass_mark;

    const { data: attemptRow } = await supabase
      .from('exam_attempts')
      .insert({
        exam_id: activeExam.id,
        student_id: studentId,
        answers,
        score_points: scorePoints,
        total_points: totalPoints,
        percentage,
        passed,
      })
      .select('*')
      .single();

    // Sync score to course_results so it appears in the student's PDF report
    await supabase.from('course_results').upsert(
      {
        student_id: studentId,
        course_id: activeExam.course_id,
        score: Math.round(percentage),
        grade: computeLetterGrade(percentage),
        status: passed ? 'COMPLETED' : 'IN_PROGRESS',
        remarks: `CBT Exam (${activeExam.title}): ${scorePoints}/${totalPoints} pts`,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'student_id,course_id' }
    );

    if (attemptRow) {
      setAttempts((prev) => [attemptRow, ...prev]);
      setLastResult(attemptRow);
    }

    setActiveExam(null);
    setSubmitting(false);
    router.refresh();
  }, [activeExam, submitting, questions, answers, supabase, studentId, router]);

  useEffect(() => {
    if (!activeExam) return;
    if (secondsLeft <= 0) {
      handleSubmitExam();
      return;
    }
    const timer = setInterval(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [activeExam, secondsLeft, handleSubmitExam]);

  const formatClock = (totalSecs: number) => {
    const m = Math.floor(Math.max(0, totalSecs) / 60);
    const s = Math.max(0, totalSecs) % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // Active Timed CBT Exam Mode
  if (activeExam && examQuestions.length > 0) {
    const currentQ = examQuestions[currentIndex];
    const answeredCount = Object.keys(answers).length;

    return (
      <div className="bg-white rounded-3xl border-2 border-[#661275] shadow-lg p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-gray-100">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#d4aa04] block">
              Live Timed Examination
            </span>
            <h2 className="text-xl font-bold text-[#661275]">{activeExam.title}</h2>
          </div>

          <div
            className={`px-4 py-2 rounded-xl font-mono text-sm font-bold ${
              secondsLeft < 60
                ? 'bg-rose-100 text-rose-700 animate-pulse'
                : 'bg-[#661275] text-[#d4aa04]'
            }`}
          >
            ⏱ {formatClock(secondsLeft)}
          </div>
        </div>

        {/* Question Jump Pills */}
        <div className="flex flex-wrap gap-1.5">
          {examQuestions.map((q, idx) => {
            const isAnswered = Boolean(answers[q.id]);
            const isCurrent = idx === currentIndex;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                className={`w-8 h-8 rounded-lg text-xs font-bold transition ${
                  isCurrent
                    ? 'bg-[#661275] text-white'
                    : isAnswered
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>

        {/* Question Body */}
        <div className="space-y-4">
          <p className="text-base font-bold text-gray-900">
            <span className="text-[#661275]">
              Question {currentIndex + 1} of {examQuestions.length}:
            </span>{' '}
            {currentQ.question_text}
          </p>

          <div className="space-y-2.5">
            {(['A', 'B', 'C', 'D'] as const).map((letter) => {
              const label =
                letter === 'A'
                  ? currentQ.option_a
                  : letter === 'B'
                  ? currentQ.option_b
                  : letter === 'C'
                  ? currentQ.option_c
                  : currentQ.option_d;
              const picked = answers[currentQ.id] === letter;

              return (
                <button
                  key={letter}
                  type="button"
                  onClick={() => setAnswers((prev) => ({ ...prev, [currentQ.id]: letter }))}
                  className={`w-full text-left p-4 rounded-2xl border-2 text-sm transition flex items-center gap-3 ${
                    picked
                      ? 'border-[#661275] bg-purple-50/70 font-semibold text-[#661275]'
                      : 'border-gray-100 hover:border-gray-300 text-gray-700'
                  }`}
                >
                  <span
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                      picked ? 'bg-[#661275] text-white' : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {letter}
                  </span>
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Navigation & Submit */}
        <div className="pt-4 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-bold text-gray-700 disabled:opacity-40"
            >
              ← Previous
            </button>
            <button
              type="button"
              disabled={currentIndex >= examQuestions.length - 1}
              onClick={() => setCurrentIndex((i) => Math.min(examQuestions.length - 1, i + 1))}
              className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-bold text-gray-700 disabled:opacity-40"
            >
              Next →
            </button>
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={handleSubmitExam}
            className="bg-[#d4aa04] hover:bg-[#b89403] text-[#661275] font-bold text-xs px-6 py-3 rounded-xl shadow transition disabled:opacity-50"
          >
            {submitting
              ? 'Grading...'
              : `Submit Exam (${answeredCount}/${examQuestions.length} Answered)`}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 sm:p-8 space-y-5">
      <div>
        <span className="text-[10px] font-bold uppercase tracking-wider text-[#d4aa04] block">
          CBT Examinations
        </span>
        <h2 className="text-xl font-bold text-[#661275]">Course Assessments &amp; Quizzes</h2>
        <p className="text-xs text-gray-500">
          Take timed course exams online. Scores are graded automatically and recorded on your academic report.
        </p>
      </div>

      {lastResult && (
        <div
          className={`p-4 rounded-2xl border text-xs font-semibold flex flex-wrap items-center justify-between gap-2 ${
            lastResult.passed
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-amber-50 border-amber-200 text-amber-900'
          }`}
        >
          <span>
            Exam Submitted! Score: {lastResult.score_points}/{lastResult.total_points} (
            {Number(lastResult.percentage).toFixed(1)}%) —{' '}
            {lastResult.passed ? 'PASSED' : 'BELOW PASS MARK'}
          </span>
          <span className="text-[11px] opacity-80">Synced to Academic Results</span>
        </div>
      )}

      {exams.length === 0 ? (
        <div className="p-6 rounded-2xl border border-dashed border-gray-200 text-center text-xs text-gray-500">
          No published exams available for your enrolled courses right now.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {exams.map((exam) => {
            const qCount = questions.filter((q) => q.exam_id === exam.id).length;
            const prevAttempt = attempts.find((a) => a.exam_id === exam.id);
            const courseLabel = courseTitles[exam.course_id] || exam.course_id;

            return (
              <div
                key={exam.id}
                className="p-5 rounded-2xl border border-gray-100 bg-slate-50/70 flex flex-col justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <span className="text-[10px] font-bold uppercase text-[#661275] bg-purple-50 px-2.5 py-0.5 rounded-full">
                    {courseLabel}
                  </span>
                  <h3 className="text-base font-bold text-[#661275]">{exam.title}</h3>
                  {exam.description && (
                    <p className="text-xs text-gray-600">{exam.description}</p>
                  )}
                  <p className="text-[11px] text-gray-500">
                    ⏱ {exam.duration_minutes} mins • {qCount} questions • Pass mark: {exam.pass_mark}%
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3 pt-3 border-t border-gray-100">
                  {prevAttempt ? (
                    <span
                      className={`text-xs font-bold ${
                        prevAttempt.passed ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      Last Score: {Number(prevAttempt.percentage).toFixed(1)}%
                    </span>
                  ) : (
                    <span className="text-xs text-gray-400">Not attempted yet</span>
                  )}

                  <button
                    type="button"
                    disabled={qCount === 0}
                    onClick={() => startExam(exam)}
                    className="bg-[#661275] hover:bg-[#520e5e] text-white font-bold text-xs px-4 py-2.5 rounded-xl transition disabled:opacity-40"
                  >
                    {prevAttempt ? 'Retake Exam' : 'Start Exam →'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}