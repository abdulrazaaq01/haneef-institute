'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import type { CourseItem } from '@/components/portal/StudentResultsClient';

export interface ExamRecord {
  id: string;
  course_id: string;
  title: string;
  description: string;
  duration_minutes: number;
  pass_mark: number;
  is_published: boolean;
  created_at?: string;
}

export interface ExamQuestionRecord {
  id: string;
  exam_id: string;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_option: 'A' | 'B' | 'C' | 'D';
  points: number;
  order_index: number;
}

export interface ExamAttemptRecord {
  id: string;
  exam_id: string;
  student_id: string;
  score_points: number;
  total_points: number;
  percentage: number;
  passed: boolean;
  submitted_at: string;
}

export default function QuizExamBuilder({
  courses,
  initialExams,
  initialQuestions,
  initialAttempts,
  studentMap,
  userId,
}: {
  courses: CourseItem[];
  initialExams: ExamRecord[];
  initialQuestions: ExamQuestionRecord[];
  initialAttempts: ExamAttemptRecord[];
  studentMap: Record<string, string>;
  userId: string;
}) {
  const supabase = createClient();
  const router = useRouter();

  const [exams, setExams] = useState<ExamRecord[]>(initialExams);
  const [questions, setQuestions] = useState<ExamQuestionRecord[]>(initialQuestions);
  const [selectedExamId, setSelectedExamId] = useState<string>(initialExams[0]?.id || '');

  // New Exam Form
  const [courseId, setCourseId] = useState<string>(courses[0]?.id || 'tajweed-quran-studies');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(30);
  const [passMark, setPassMark] = useState(50);
  const [creatingExam, setCreatingExam] = useState(false);

  // New Question Form
  const [questionText, setQuestionText] = useState('');
  const [optionA, setOptionA] = useState('');
  const [optionB, setOptionB] = useState('');
  const [optionC, setOptionC] = useState('');
  const [optionD, setOptionD] = useState('');
  const [correctOption, setCorrectOption] = useState<'A' | 'B' | 'C' | 'D'>('A');
  const [points, setPoints] = useState(1);
  const [addingQuestion, setAddingQuestion] = useState(false);

  const [banner, setBanner] = useState<{ ok: boolean; msg: string } | null>(null);

  const activeExam = exams.find((e) => e.id === selectedExamId) || null;
  const activeQuestions = questions.filter((q) => q.exam_id === selectedExamId);

  const handleCreateExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setCreatingExam(true);
    setBanner(null);

    const { data, error } = await supabase
      .from('exams')
      .insert({
        course_id: courseId,
        title: title.trim(),
        description: description.trim(),
        duration_minutes: Math.max(5, Number(durationMinutes) || 30),
        pass_mark: Math.min(100, Math.max(1, Number(passMark) || 50)),
        is_published: false,
        created_by: userId,
      })
      .select('*')
      .single();

    setCreatingExam(false);

    if (error) {
      setBanner({ ok: false, msg: error.message });
      return;
    }

    setExams((prev) => [data, ...prev]);
    setSelectedExamId(data.id);
    setTitle('');
    setDescription('');
    setBanner({ ok: true, msg: `Created "${data.title}". Add questions below, then publish.` });
    router.refresh();
  };

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedExamId || !questionText.trim()) return;

    setAddingQuestion(true);
    setBanner(null);

    const { data, error } = await supabase
      .from('exam_questions')
      .insert({
        exam_id: selectedExamId,
        question_text: questionText.trim(),
        option_a: optionA.trim(),
        option_b: optionB.trim(),
        option_c: optionC.trim(),
        option_d: optionD.trim(),
        correct_option: correctOption,
        points: Math.max(1, Number(points) || 1),
        order_index: activeQuestions.length + 1,
      })
      .select('*')
      .single();

    setAddingQuestion(false);

    if (error) {
      setBanner({ ok: false, msg: error.message });
      return;
    }

    setQuestions((prev) => [...prev, data]);
    setQuestionText('');
    setOptionA('');
    setOptionB('');
    setOptionC('');
    setOptionD('');
    setCorrectOption('A');
    setPoints(1);
    setBanner({ ok: true, msg: 'Question added to exam bank.' });
    router.refresh();
  };

  const handleDeleteQuestion = async (questionId: string) => {
    const { error } = await supabase.from('exam_questions').delete().eq('id', questionId);
    if (!error) {
      setQuestions((prev) => prev.filter((q) => q.id !== questionId));
      router.refresh();
    }
  };

  const handleTogglePublish = async (exam: ExamRecord) => {
    const examQs = questions.filter((q) => q.exam_id === exam.id);
    if (!exam.is_published && examQs.length === 0) {
      setBanner({ ok: false, msg: 'Add at least 1 question before publishing this exam.' });
      return;
    }

    const { data, error } = await supabase
      .from('exams')
      .update({ is_published: !exam.is_published })
      .eq('id', exam.id)
      .select('*')
      .single();

    if (!error && data) {
      setExams((prev) => prev.map((item) => (item.id === exam.id ? data : item)));
      setBanner({
        ok: true,
        msg: data.is_published
          ? `"${data.title}" is now LIVE in the Student Portal.`
          : `"${data.title}" unpublished (draft).`,
      });
      router.refresh();
    }
  };

  const handleDeleteExam = async (examId: string) => {
    const { error } = await supabase.from('exams').delete().eq('id', examId);
    if (!error) {
      const remaining = exams.filter((e) => e.id !== examId);
      setExams(remaining);
      setQuestions((prev) => prev.filter((q) => q.exam_id !== examId));
      if (selectedExamId === examId) {
        setSelectedExamId(remaining[0]?.id || '');
      }
      router.refresh();
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 sm:p-8 space-y-8">
      {/* Header */}
      <div className="border-b border-gray-100 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#d4aa04] block">
            CBT &amp; Quizboot Assessment Engine
          </span>
          <h2 className="text-xl font-bold text-[#661275]">
            Timed Exams &amp; Question Bank Builder
          </h2>
          <p className="text-xs text-gray-500">
            Create timed multiple-choice exams per course, publish to students, and auto-sync scores to academic results.
          </p>
        </div>
      </div>

      {banner && (
        <div
          className={`p-3.5 rounded-xl text-xs font-semibold ${
            banner.ok
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-rose-50 text-rose-800 border border-rose-200'
          }`}
        >
          {banner.msg}
        </div>
      )}

      {/* Top Grid: Create New Exam + Existing Exams List */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <form onSubmit={handleCreateExam} className="space-y-4 bg-slate-50/80 p-5 rounded-2xl border border-gray-100">
          <h3 className="text-sm font-bold text-[#661275] uppercase tracking-wider">
            1. Create New Timed Exam
          </h3>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
              Course
            </label>
            <select
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-[#661275]"
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
              Exam / Quiz Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Week 4 Tajweed Assessment"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-[#661275]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                Duration (Mins)
              </label>
              <input
                type="number"
                min={5}
                max={180}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-[#661275]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                Pass Mark (%)
              </label>
              <input
                type="number"
                min={1}
                max={100}
                value={passMark}
                onChange={(e) => setPassMark(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-[#661275]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
              Instructions (Optional)
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Answer all questions before the countdown ends..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-[#661275]"
            />
          </div>

          <button
            type="submit"
            disabled={creatingExam}
            className="w-full bg-[#661275] hover:bg-[#520e5e] text-white font-bold text-xs py-3 rounded-xl transition disabled:opacity-50"
          >
            {creatingExam ? 'Creating...' : '+ Create Exam Paper'}
          </button>
        </form>

        {/* Exam Papers Shelf */}
        <div className="lg:col-span-2 space-y-3">
          <h3 className="text-sm font-bold text-[#661275] uppercase tracking-wider">
            2. Select Exam Paper to Edit Questions ({exams.length})
          </h3>

          {exams.length === 0 ? (
            <div className="p-8 rounded-2xl border border-dashed border-gray-200 text-center text-xs text-gray-500">
              No exams created yet. Create your first timed assessment on the left.
            </div>
          ) : (
            <div className="space-y-3">
              {exams.map((exam) => {
                const qCount = questions.filter((q) => q.exam_id === exam.id).length;
                const isSelected = exam.id === selectedExamId;
                const courseTitle =
                  courses.find((c) => c.id === exam.course_id)?.title || exam.course_id;

                return (
                  <div
                    key={exam.id}
                    onClick={() => setSelectedExamId(exam.id)}
                    className={`p-4 rounded-2xl border-2 cursor-pointer transition flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                      isSelected
                        ? 'border-[#661275] bg-purple-50/40'
                        : 'border-gray-100 bg-slate-50/60 hover:border-gray-300'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-sm text-[#661275]">{exam.title}</span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            exam.is_published
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {exam.is_published ? 'Published (Live)' : 'Draft'}
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-500">
                        {courseTitle} • {exam.duration_minutes} mins • Pass: {exam.pass_mark}% •{' '}
                        <strong>{qCount} question(s)</strong>
                      </p>
                    </div>

                    <div
                      className="flex items-center gap-2 shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => handleTogglePublish(exam)}
                        className="px-3 py-1.5 rounded-lg bg-white border border-gray-200 text-xs font-bold text-[#661275] hover:bg-purple-50"
                      >
                        {exam.is_published ? 'Unpublish' : 'Publish Live'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteExam(exam.id)}
                        className="px-3 py-1.5 rounded-lg bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700 hover:bg-rose-100"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Section: Question Bank Editor for Active Exam */}
      {activeExam && (
        <div className="pt-6 border-t border-gray-100 grid grid-cols-1 lg:grid-cols-3 gap-8">
          <form onSubmit={handleAddQuestion} className="space-y-3 bg-slate-50/80 p-5 rounded-2xl border border-gray-100">
            <h3 className="text-sm font-bold text-[#661275] uppercase tracking-wider">
              3. Add Question to "{activeExam.title}"
            </h3>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                Question Prompt
              </label>
              <textarea
                rows={2}
                required
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
                placeholder="Type the multiple-choice question..."
                className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-[#661275]"
              />
            </div>

            <div className="space-y-2">
              <input
                type="text"
                required
                value={optionA}
                onChange={(e) => setOptionA(e.target.value)}
                placeholder="Option A"
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs bg-white"
              />
              <input
                type="text"
                required
                value={optionB}
                onChange={(e) => setOptionB(e.target.value)}
                placeholder="Option B"
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs bg-white"
              />
              <input
                type="text"
                required
                value={optionC}
                onChange={(e) => setOptionC(e.target.value)}
                placeholder="Option C"
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs bg-white"
              />
              <input
                type="text"
                required
                value={optionD}
                onChange={(e) => setOptionD(e.target.value)}
                placeholder="Option D"
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs bg-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                  Correct Answer
                </label>
                <select
                  value={correctOption}
                  onChange={(e) => setCorrectOption(e.target.value as 'A' | 'B' | 'C' | 'D')}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs bg-white font-bold text-[#661275]"
                >
                  <option value="A">Option A</option>
                  <option value="B">Option B</option>
                  <option value="C">Option C</option>
                  <option value="D">Option D</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                  Points
                </label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={points}
                  onChange={(e) => setPoints(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs bg-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={addingQuestion}
              className="w-full bg-[#d4aa04] hover:bg-[#b89403] text-[#661275] font-bold text-xs py-3 rounded-xl transition disabled:opacity-50"
            >
              {addingQuestion ? 'Adding...' : '+ Save Question to Bank'}
            </button>
          </form>

          {/* Question Bank Preview */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-sm font-bold text-[#661275] uppercase tracking-wider">
              Question Bank ({activeQuestions.length} Questions)
            </h3>

            {activeQuestions.length === 0 ? (
              <div className="p-8 rounded-2xl border border-dashed border-gray-200 text-center text-xs text-gray-500">
                No questions in "{activeExam.title}" yet. Add questions using the form on the left.
              </div>
            ) : (
              <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
                {activeQuestions.map((q, idx) => (
                  <div
                    key={q.id}
                    className="p-4 rounded-2xl border border-gray-100 bg-slate-50/70 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-xs font-bold text-gray-800">
                        <span className="text-[#661275]">Q{idx + 1}.</span> {q.question_text}{' '}
                        <span className="text-[10px] text-gray-400">({q.points} pt)</span>
                      </p>
                      <button
                        type="button"
                        onClick={() => handleDeleteQuestion(q.id)}
                        className="text-[11px] font-bold text-rose-600 hover:underline shrink-0"
                      >
                        Remove
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px]">
                      {(['A', 'B', 'C', 'D'] as const).map((letter) => {
                        const text =
                          letter === 'A'
                            ? q.option_a
                            : letter === 'B'
                            ? q.option_b
                            : letter === 'C'
                            ? q.option_c
                            : q.option_d;
                        const isCorrect = q.correct_option === letter;

                        return (
                          <div
                            key={letter}
                            className={`px-2.5 py-1.5 rounded-lg border ${
                              isCorrect
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-800 font-bold'
                                : 'bg-white border-gray-100 text-gray-600'
                            }`}
                          >
                            <strong>{letter}.</strong> {text} {isCorrect ? '✓' : ''}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Recent Student Submissions Log */}
      {initialAttempts.length > 0 && (
        <div className="pt-6 border-t border-gray-100 space-y-3">
          <h3 className="text-sm font-bold text-[#661275] uppercase tracking-wider">
            Live CBT Exam Submissions ({initialAttempts.length})
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-100 text-[11px] text-gray-400 uppercase">
                  <th className="pb-2">Student</th>
                  <th className="pb-2">Exam</th>
                  <th className="pb-2">Score</th>
                  <th className="pb-2">Percentage</th>
                  <th className="pb-2 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {initialAttempts.map((att) => {
                  const examTitle = exams.find((e) => e.id === att.exam_id)?.title || 'Exam';
                  const studentName = studentMap[att.student_id] || att.student_id.slice(0, 8);
                  return (
                    <tr key={att.id}>
                      <td className="py-2.5 font-semibold text-gray-800">{studentName}</td>
                      <td className="py-2.5 text-gray-600">{examTitle}</td>
                      <td className="py-2.5 font-mono">
                        {att.score_points}/{att.total_points}
                      </td>
                      <td className="py-2.5 font-bold text-[#661275]">
                        {Number(att.percentage).toFixed(1)}%
                      </td>
                      <td className="py-2.5 text-right">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            att.passed
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {att.passed ? 'Passed' : 'Failed'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}