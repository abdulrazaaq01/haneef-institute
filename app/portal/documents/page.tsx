import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import StudentDocumentsClient from '@/components/portal/StudentDocumentsClient';

export default async function StudentDocumentsPage() {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return redirect('/login?message=Please+log+in+to+view+your+documents+and+results.');
  }

  const [
    { data: documents },
    { data: enrollments },
    { data: dbCourses },
    { data: lessons },
    { data: progressRows },
    { data: resultsRows },
  ] = await Promise.all([
    supabase
      .from('student_documents')
      .select('*')
      .eq('student_id', user.id)
      .order('created_at', { ascending: false }),
    supabase.from('enrollments').select('course_id').eq('user_id', user.id),
    supabase.from('courses').select('id, slug, title'),
    supabase
      .from('course_lessons')
      .select('id, course_id, title, sort_order')
      .order('sort_order', { ascending: true }),
    supabase.from('lesson_progress').select('lesson_id').eq('student_id', user.id),
    supabase.from('course_results').select('*').eq('student_id', user.id),
  ]);

  const courseMap = new Map<string, { id: string; title: string }>();

  (dbCourses || []).forEach((c: any) => {
    const key = c.slug || c.id;
    if (key) courseMap.set(key, { id: key, title: c.title || key });
  });

  (enrollments || []).forEach((e: any) => {
    if (e.course_id && !courseMap.has(e.course_id)) {
      courseMap.set(e.course_id, {
        id: e.course_id,
        title: e.course_id.replace(/-/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase()),
      });
    }
  });

  (resultsRows || []).forEach((r: any) => {
    if (r.course_id && !courseMap.has(r.course_id)) {
      courseMap.set(r.course_id, { id: r.course_id, title: r.course_title || r.course_id });
    }
  });

  return (
    <div className="bg-slate-50 min-h-[calc(100vh-4rem)] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="bg-[#661275] text-white p-6 sm:p-8 rounded-3xl shadow-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <span className="text-xs font-bold text-[#d4aa04] uppercase tracking-wider block mb-1">
              Student Records &amp; Academics
            </span>
            <h1 className="text-2xl font-bold">Documents &amp; Results</h1>
            <p className="text-xs text-purple-200 mt-1">
              Access your payment receipts, completion certificates, course progress, and grades in one place.
            </p>
          </div>
          <Link
            href="/portal"
            className="bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition border border-white/10"
          >
            ← Back to Portal
          </Link>
        </div>

      <StudentDocumentsClient
          studentId={user.id}
          studentEmail={user.email}
          documents={documents || []}
          courses={Array.from(courseMap.values())}
          lessons={lessons || []}
          completedLessonIds={(progressRows || []).map((p: any) => p.lesson_id)}
          results={resultsRows || []}
        />
      </div>
    </div>
  );
}