import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import TutorMaterialStudio from '@/components/TutorMaterialStudio';
import TutorStudioClient from '@/components/admin/TutorStudioClient';
import ResultsGradingPanel from '@/components/admin/ResultsGradingPanel';
import QuizExamBuilder from '@/components/admin/QuizExamBuilder';
import CollapsibleSection from '@/components/admin/CollapsibleSection';

const DEFAULT_COURSES = [
  { id: 'tajweed-quran-studies', title: 'Quran Foundations' },
  { id: 'hadith-sciences', title: 'Intro to Hadith Studies & Methodology' },
  { id: 'islamic-jurisprudence-fiqh', title: 'Fiqh of worship & Transactions' },
  { id: 'classical-arabic-language', title: 'Arabic Language Foundations' },
];

export default async function TutorDashboardPage() {
  const supabase = await createClient();

  // 1. Verify Authentication
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) {
    return redirect('/login?message=Please+log+in+to+access+the+tutor+dashboard.');
  }

  // 2. Verify Tutor or IT/Super Authorization Role
  const { data: roles } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', user.id);

  const userRoles = roles?.map((r) => r.role) || [];
  const isIT =
    userRoles.includes('IT_TEAM') ||
    userRoles.includes('IT_ADMIN') ||
    userRoles.includes('SUPER_ADMIN');
  const isTutor = userRoles.includes('TUTOR');

  if (!isIT && !isTutor) {
    return redirect('/portal?message=Access+Denied:+Tutor+privileges+required.');
  }

  // 3. Fetch Enrollments, Courses, Lessons, Event Forms, Submissions, Profiles, Results & Exams
  const [
    { data: enrollments, error: enrollError },
    { data: dbCourses },
    { data: lessons },
    { data: forms },
    { data: submissions },
    { data: profiles },
    { data: existingResults },
    { data: examsData },
    { data: questionsData },
    { data: attemptsData },
  ] = await Promise.all([
    supabase
      .from('enrollments')
      .select('id, course_id, status, created_at, user_id')
      .eq('status', 'ACTIVE')
      .order('created_at', { ascending: false }),
    supabase.from('courses').select('*').order('created_at', { ascending: false }),
    supabase.from('course_lessons').select('*').order('sort_order', { ascending: true }),
    supabase.from('event_forms').select('*').order('created_at', { ascending: false }),
    supabase.from('event_submissions').select('*').order('submitted_at', { ascending: false }),
    supabase.from('profiles').select('id, full_name, email').order('full_name', { ascending: true }),
    supabase.from('course_results').select('*').order('updated_at', { ascending: false }),
    supabase.from('exams').select('*').order('created_at', { ascending: false }),
    supabase.from('exam_questions').select('*').order('order_index', { ascending: true }),
    supabase.from('exam_attempts').select('*').order('submitted_at', { ascending: false }),
  ]);

  // 4. Build a clean list of courses for the tutor dropdowns
  const courseMap = new Map<string, { id: string; title: string }>();

  DEFAULT_COURSES.forEach((c) => courseMap.set(c.id, c));

  (dbCourses || []).forEach((c: any) => {
    const key = c.slug || c.id;
    if (key) {
      courseMap.set(key, {
        id: key,
        title: c.title || key.replace(/-/g, ' '),
      });
    }
  });

  (enrollments || []).forEach((e: any) => {
    if (e.course_id && !courseMap.has(e.course_id)) {
      courseMap.set(e.course_id, {
        id: e.course_id,
        title: e.course_id
          .replace(/-/g, ' ')
          .replace(/\b\w/g, (l: string) => l.toUpperCase()),
      });
    }
  });

  const courseOptions = Array.from(courseMap.values());

  const studentMap: Record<string, string> = {};
  (profiles || []).forEach((p: any) => {
    studentMap[p.id] = p.full_name || p.email || p.id.slice(0, 8);
  });

  const studioCourses = courseOptions.map((c) => ({
    id: c.id,
    slug: c.id,
    title: c.title,
    category: 'General Studies',
    description: '',
    level: 'Beginner',
    is_published: true,
  }));

  return (
    <div className="py-6 space-y-6">
      {/* Header Bar */}
      <div className="bg-[#661275] text-white p-6 sm:p-8 rounded-3xl shadow-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <span className="text-xs font-bold text-[#d4aa04] uppercase tracking-wider block mb-1">
            Academic Management • Tutor Portal
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold">Tutor Dashboard</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/portal"
            className="bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition border border-white/10"
          >
            ← Back to Portal
          </Link>
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-1">
          <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Active Enrollments</span>
          <p className="text-2xl font-bold text-[#661275]">
            {enrollments ? enrollments.length : 0}
          </p>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-1">
          <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Assigned Status</span>
          <p className="text-sm font-semibold text-emerald-600 flex items-center gap-1.5 mt-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Verified Instructor
          </p>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-1">
          <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">System Role</span>
          <p className="text-sm font-semibold text-gray-700 mt-1">
            {isIT ? 'IT / Super Admin' : 'Course Tutor'}
          </p>
        </div>
      </div>

      {/* Active Student Rosters (Open by default) */}
      <CollapsibleSection
        title="Active Student Rosters"
        subtitle="Real-time enrolled students and course workspaces"
        badge={enrollments?.length ?? 0}
        defaultOpen={true}
      >
        {enrollError ? (
          <div className="p-4 text-center text-rose-600 text-xs font-semibold">
            Error loading enrollments. Please verify your Supabase table schema.
          </div>
        ) : !enrollments || enrollments.length === 0 ? (
          <div className="p-8 text-center space-y-2">
            <span className="text-3xl block">📚</span>
            <p className="text-sm font-semibold text-gray-600">No active student enrollments found.</p>
            <p className="text-xs text-gray-400">Students who register for your courses will appear here.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 text-gray-400 uppercase font-bold tracking-wider border-b border-gray-100">
                  <th className="p-3.5 sm:px-5">Course</th>
                  <th className="p-3.5 sm:px-5">Student</th>
                  <th className="p-3.5 sm:px-5">Status</th>
                  <th className="p-3.5 sm:px-5">Enrolled</th>
                  <th className="p-3.5 sm:px-5 text-right">Workspace</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-600 font-medium">
                {enrollments.map((item) => (
                  <tr key={item.id} className="hover:bg-purple-50/40 transition">
                    <td className="p-3.5 sm:px-5 font-bold text-[#661275] capitalize whitespace-nowrap">
                      {item.course_id.replace(/-/g, ' ')}
                    </td>
                    <td className="p-3.5 sm:px-5 text-gray-700 whitespace-nowrap">
                      {studentMap[item.user_id] || item.user_id.slice(0, 8)}
                    </td>
                    <td className="p-3.5 sm:px-5 whitespace-nowrap">
                      <span className="px-2.5 py-1 bg-emerald-50 text-emerald-800 rounded-lg font-bold text-[10px] uppercase">
                        {item.status}
                      </span>
                    </td>
                    <td className="p-3.5 sm:px-5 text-gray-500 whitespace-nowrap">
                      {new Date(item.created_at).toLocaleDateString()}
                    </td>
                    <td className="p-3.5 sm:px-5 text-right whitespace-nowrap">
                      <Link
                        href={`/portal/courses/${item.course_id}`}
                        className="text-[#661275] hover:underline font-bold"
                      >
                        Open →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CollapsibleSection>

      {/* Course, Lesson & Event Form Studio */}
      <CollapsibleSection
        title="Course, Lesson & Event Form Studio"
        subtitle="Create courses, add lessons, and review event form submissions"
        badge={studioCourses.length}
        defaultOpen={false}
      >
        <TutorStudioClient
          courses={studioCourses}
          lessons={lessons || []}
          forms={forms || []}
          submissions={submissions || []}
          currentUserId={user.id}
        />
      </CollapsibleSection>

      {/* Tutor Material Upload Studio */}
      <CollapsibleSection
        title="Course Materials & Uploads"
        subtitle="Upload study notes, handouts, and media resources for courses"
        defaultOpen={false}
      >
        <TutorMaterialStudio initialCourses={courseOptions} />
      </CollapsibleSection>

      {/* Timed Tests & Exams Builder */}
      <CollapsibleSection
        title="Timed Tests & Exams Builder"
        subtitle="Manage exams, question banks, and student CBT attempts"
        badge={examsData?.length ?? 0}
        defaultOpen={false}
      >
        <QuizExamBuilder
          courses={courseOptions}
          initialExams={examsData || []}
          initialQuestions={questionsData || []}
          initialAttempts={attemptsData || []}
          studentMap={studentMap}
          userId={user.id}
        />
      </CollapsibleSection>

      {/* Student Grades & Assessment Remarks */}
      <CollapsibleSection
        title="Student Grades & Assessment Remarks"
        subtitle="Record and update course scores and tutor remarks"
        badge={existingResults?.length ?? 0}
        defaultOpen={false}
      >
        <ResultsGradingPanel
          students={profiles || []}
          courses={courseOptions}
          existingResults={existingResults || []}
          graderId={user.id}
        />
      </CollapsibleSection>
    </div>
  );
}