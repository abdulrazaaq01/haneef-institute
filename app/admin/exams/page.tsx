import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import ExamsDeskClient from '@/components/admin/ExamsDeskClient';

const DEFAULT_COURSES = [
  { id: 'tajweed-quran-studies', title: 'Quran Foundations' },
  { id: 'hadith-sciences', title: 'Intro to Hadith Studies & Methodology' },
  { id: 'islamic-jurisprudence-fiqh', title: 'Fiqh of worship & Transactions' },
  { id: 'classical-arabic-language', title: 'Arabic Language Foundations' },
];

export default async function ExamsDeskPage() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return redirect('/login?message=Please+log+in+to+access+the+Exams+Desk.');
  }

  const { data: rolesData } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', user.id);

  const userRoles = (rolesData || []).map((r: any) => r.role);
  const isSuperAdmin =
    userRoles.includes('SUPER_ADMIN') ||
    userRoles.includes('IT_ADMIN') ||
    userRoles.includes('IT_TEAM');
  const isExamsOfficer =
    userRoles.includes('EXAMS_OFFICER') || userRoles.includes('EXAM_OFFICER');

  if (!isSuperAdmin && !isExamsOfficer) {
    return redirect('/portal?message=Access+Denied:+Exams+privileges+required.');
  }

  const [
    { data: profiles },
    { data: dbCourses },
    { data: existingResults },
    { data: examsData },
    { data: questionsData },
    { data: attemptsData },
  ] = await Promise.all([
    supabase.from('profiles').select('id, full_name, email').order('full_name', { ascending: true }),
    supabase.from('courses').select('id, slug, title').order('created_at', { ascending: false }),
    supabase.from('course_results').select('*').order('updated_at', { ascending: false }),
    supabase.from('exams').select('*').order('created_at', { ascending: false }),
    supabase.from('exam_questions').select('*').order('order_index', { ascending: true }),
    supabase.from('exam_attempts').select('*').order('submitted_at', { ascending: false }),
  ]);

  const courseMap = new Map<string, { id: string; title: string }>();
  DEFAULT_COURSES.forEach((c) => courseMap.set(c.id, c));
  (dbCourses || []).forEach((c: any) => {
    const key = c.slug || c.id;
    if (key) {
      courseMap.set(key, { id: key, title: c.title || key.replace(/-/g, ' ') });
    }
  });

  const coursesList = Array.from(courseMap.values());

  return (
    <div className="py-6 space-y-6">
      {/* Consistent Header Bar */}
      <div className="bg-[#661275] text-white p-6 sm:p-8 rounded-3xl shadow-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <span className="text-xs font-bold text-[#d4aa04] uppercase tracking-wider block mb-1">
            Academic Assessment • CBT Engine, Questions &amp; Results
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold">Exams Desk</h1>
          <p className="text-xs text-purple-200 mt-1">
            Create CBT exams, manage question banks, review student attempts, and publish course grades.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/tutors"
            className="bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition border border-white/10"
          >
            Tutor Desk →
          </Link>
          <Link
            href="/admin/secretary"
            className="bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition border border-white/10"
          >
            ← Secretary
          </Link>
        </div>
      </div>

      {/* Responsive 2x2 / 4x1 Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-5 sm:p-6 rounded-3xl border border-gray-100 shadow-sm space-y-1">
          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
            Active Exams
          </span>
          <p className="text-2xl font-bold text-[#661275]">
            {examsData?.length ?? 0}
          </p>
        </div>
        <div className="bg-white p-5 sm:p-6 rounded-3xl border border-gray-100 shadow-sm space-y-1">
          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
            Question Bank
          </span>
          <p className="text-2xl font-bold text-[#661275]">
            {questionsData?.length ?? 0}
          </p>
        </div>
        <div className="bg-white p-5 sm:p-6 rounded-3xl border border-gray-100 shadow-sm space-y-1">
          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
            CBT Submissions
          </span>
          <p className="text-2xl font-bold text-[#661275]">
            {attemptsData?.length ?? 0}
          </p>
        </div>
        <div className="bg-white p-5 sm:p-6 rounded-3xl border border-gray-100 shadow-sm space-y-1">
          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
            Published Grades
          </span>
          <p className="text-2xl font-bold text-[#661275]">
            {existingResults?.length ?? 0}
          </p>
        </div>
      </div>

      <ExamsDeskClient
        students={profiles || []}
        courses={coursesList}
        existingResults={existingResults || []}
        exams={examsData || []}
        questions={questionsData || []}
        attempts={attemptsData || []}
        graderId={user.id}
      />
    </div>
  );
}