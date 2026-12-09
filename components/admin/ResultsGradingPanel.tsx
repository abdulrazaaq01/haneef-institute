'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import type { MemberOption } from '@/components/admin/SecretaryDocumentsPanel';
import type { CourseItem, ResultRow } from '@/components/portal/StudentResultsClient';

export default function ResultsGradingPanel({
  students,
  courses,
  existingResults,
  graderId,
}: {
  students: MemberOption[];
  courses: CourseItem[];
  existingResults: (ResultRow & { student_id: string })[];
  graderId: string;
}) {
  const supabase = createClient();
  const router = useRouter();

  const [studentId, setStudentId] = useState(students[0]?.id || '');
  const [courseId, setCourseId] = useState(courses[0]?.id || '');
  const [score, setScore] = useState<string>('85');
  const [gradeLetter, setGradeLetter] = useState('A');
  const [status, setStatus] = useState<'IN_PROGRESS' | 'COMPLETED'>('IN_PROGRESS');
  const [remarks, setRemarks] = useState('');
  const [saving, setSaving] = useState(false);
  const [banner, setBanner] = useState<{ ok: boolean; text: string } | null>(null);

  const handleSaveResult = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId || !courseId) return;

    setSaving(true);
    setBanner(null);

    const selectedCourse = courses.find((c) => c.id === courseId);
    const parsedScore = score.trim() === '' ? null : Number(score);

    const { error } = await supabase.from('course_results').upsert(
      {
        student_id: studentId,
        course_id: courseId,
        course_title: selectedCourse?.title || courseId,
        score: parsedScore !== null && !Number.isNaN(parsedScore) ? parsedScore : null,
        grade_letter: gradeLetter.trim() || null,
        status,
        remarks: remarks.trim(),
        graded_by: graderId,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'student_id,course_id' }
    );

    setSaving(false);
    if (error) {
      setBanner({ ok: false, text: error.message });
    } else {
      setRemarks('');
      setBanner({ ok: true, text: 'Student grade and progress status saved!' });
      router.refresh();
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="border-b border-gray-100 pb-4">
        <span className="text-[11px] font-bold uppercase text-[#d4aa04] block">
          Assessment &amp; Grading
        </span>
        <h2 className="text-lg font-bold text-[#661275]">Record Student Grades &amp; Progress</h2>
        <p className="text-xs text-gray-400">
          Update scores, grades, and remarks that appear immediately in the student&apos;s Results panel.
        </p>
      </div>

      {banner && (
        <div
          className={`p-3.5 rounded-2xl text-xs font-semibold border ${
            banner.ok
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-rose-50 text-rose-800 border-rose-200'
          }`}
        >
          {banner.text}
        </div>
      )}

      <form onSubmit={handleSaveResult} className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-[11px] font-bold uppercase text-gray-500 mb-1">
            Student
          </label>
          <select
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs bg-white"
          >
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.full_name || s.email || s.id.slice(0, 8)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase text-gray-500 mb-1">
            Course
          </label>
          <select
            value={courseId}
            onChange={(e) => setCourseId(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs bg-white"
          >
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-bold uppercase text-gray-500 mb-1">
              Score (%)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              max="100"
              value={score}
              onChange={(e) => setScore(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase text-gray-500 mb-1">
              Grade
            </label>
            <input
              type="text"
              value={gradeLetter}
              onChange={(e) => setGradeLetter(e.target.value)}
              placeholder="A, B+, Pass"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase text-gray-500 mb-1">
            Course Status
          </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as 'IN_PROGRESS' | 'COMPLETED')}
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs bg-white"
          >
            <option value="IN_PROGRESS">IN_PROGRESS</option>
            <option value="COMPLETED">COMPLETED</option>
          </select>
        </div>

        <div className="md:col-span-2">
          <label className="block text-[11px] font-bold uppercase text-gray-500 mb-1">
            Remarks / Feedback (Optional)
          </label>
          <input
            type="text"
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            placeholder="e.g., Strong recitation and weekly quiz performance"
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs"
          />
        </div>

        <div className="md:col-span-3">
          <button
            type="submit"
            disabled={saving || !studentId || !courseId}
            className="bg-[#661275] hover:bg-[#520e5e] text-white font-bold text-xs py-3 px-6 rounded-xl transition disabled:opacity-50"
          >
            {saving ? 'Saving Grade...' : 'Save Student Result'}
          </button>
        </div>
      </form>

      {existingResults.length > 0 && (
        <div className="pt-4 border-t border-gray-100 space-y-2">
          <div className="text-[11px] font-bold uppercase text-gray-400">
            Recorded Results ({existingResults.length})
          </div>
          <div className="space-y-1.5">
            {existingResults.slice(0, 8).map((r, idx) => (
              <div
                key={`${r.student_id}-${r.course_id}-${idx}`}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 text-xs"
              >
                <div>
                  <span className="font-bold text-gray-800">{r.course_title}</span>
                  <span className="ml-2 font-mono text-[11px] text-gray-400">
                    {r.student_id.slice(0, 8)}...
                  </span>
                </div>
                <div className="font-bold text-[#661275]">
                  {r.grade_letter || '—'} {r.score !== null ? `(${r.score}%)` : ''} • {r.status}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}