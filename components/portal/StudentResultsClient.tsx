'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';

export interface CourseItem {
  id: string;
  title: string;
}

export interface LessonItem {
  id: string;
  course_id: string;
  title: string;
  sort_order: number;
}

export interface ResultRow {
  id?: string;
  course_id: string;
  course_title: string;
  score: number | null;
  grade_letter: string | null;
  status: string;
  remarks: string | null;
  updated_at?: string;
}

export default function StudentResultsClient({
  studentId,
  courses,
  lessons,
  completedLessonIds,
  results,
}: {
  studentId: string;
  courses: CourseItem[];
  lessons: LessonItem[];
  completedLessonIds: string[];
  results: ResultRow[];
}) {
  const supabase = createClient();
  const router = useRouter();

  const [completedSet, setCompletedSet] = useState<Set<string>>(
    () => new Set(completedLessonIds)
  );
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const resultMap = new Map<string, ResultRow>();
  results.forEach((r) => resultMap.set(r.course_id, r));

  const handleToggleLesson = async (courseId: string, lessonId: string) => {
    setTogglingId(lessonId);
    const alreadyDone = completedSet.has(lessonId);

    if (alreadyDone) {
      const { error } = await supabase
        .from('lesson_progress')
        .delete()
        .eq('student_id', studentId)
        .eq('lesson_id', lessonId);

      if (!error) {
        setCompletedSet((prev) => {
          const next = new Set(prev);
          next.delete(lessonId);
          return next;
        });
        router.refresh();
      }
    } else {
      const { error } = await supabase.from('lesson_progress').insert({
        student_id: studentId,
        course_id: courseId,
        lesson_id: lessonId,
      });

      if (!error) {
        setCompletedSet((prev) => {
          const next = new Set(prev);
          next.add(lessonId);
          return next;
        });
        router.refresh();
      }
    }

    setTogglingId(null);
  };

  return (
    <div className="space-y-6">
      {courses.length === 0 ? (
        <div className="bg-white rounded-3xl border border-gray-100 p-10 text-center space-y-2">
          <p className="text-sm font-bold text-gray-700">No active courses or results yet</p>
          <p className="text-xs text-gray-400">
            Enroll in a course to track lesson completion and view assessment grades here.
          </p>
        </div>
      ) : (
        courses.map((course) => {
          const cLessons = lessons.filter((l) => l.course_id === course.id);
          const doneCount = cLessons.filter((l) => completedSet.has(l.id)).length;
          const progressPct =
            cLessons.length > 0 ? Math.round((doneCount / cLessons.length) * 100) : 0;

          const res = resultMap.get(course.id);

          return (
            <div
              key={course.id}
              className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-[#661275]">{course.title}</h2>
                  <p className="text-xs text-gray-400">
                    {doneCount} of {cLessons.length} lessons completed ({progressPct}%)
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`px-3 py-1 rounded-xl text-xs font-bold ${
                      res?.status === 'COMPLETED'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-purple-100 text-[#661275]'
                    }`}
                  >
                    {res?.status === 'COMPLETED' ? 'Completed' : 'In Progress'}
                  </span>

                  <span className="px-3 py-1 rounded-xl bg-amber-50 border border-[#d4aa04]/40 text-xs font-bold text-gray-800">
                    Grade: {res?.grade_letter || 'Pending'}
                    {res?.score !== null && res?.score !== undefined ? ` (${res.score}%)` : ''}
                  </span>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#661275] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              {res?.remarks && (
                <div className="p-3 rounded-2xl bg-slate-50 border border-gray-100 text-xs text-gray-600">
                  <strong className="text-[#661275]">Instructor / Exam Note:</strong> {res.remarks}
                </div>
              )}

              {/* Lesson Completion Checklist */}
              {cLessons.length > 0 && (
                <div className="pt-2 border-t border-gray-100 space-y-2">
                  <div className="text-[11px] font-bold uppercase text-gray-400">
                    Study Progress Checklist
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {cLessons.map((les) => {
                      const checked = completedSet.has(les.id);
                      return (
                        <label
                          key={les.id}
                          className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-xs cursor-pointer transition ${
                            checked
                              ? 'bg-emerald-50/60 border-emerald-200 text-gray-800'
                              : 'bg-slate-50 border-gray-100 text-gray-700 hover:bg-purple-50/40'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            disabled={togglingId === les.id}
                            onChange={() => handleToggleLesson(course.id, les.id)}
                            className="rounded accent-[#661275]"
                          />
                          <span className={checked ? 'line-through text-gray-500' : 'font-medium'}>
                            {les.title}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}