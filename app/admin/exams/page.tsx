import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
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

  return (
    <ExamsDeskClient
      students={profiles || []}
      courses={Array.from(courseMap.values())}
      existingResults={existingResults || []}
      exams={examsData || []}
      questions={questionsData || []}
      attempts={attemptsData || []}
      graderId={user.id}
    />
  );
}