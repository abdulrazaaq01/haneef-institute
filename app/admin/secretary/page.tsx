import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import SecretaryDirectoryClient from '@/components/admin/SecretaryDirectoryClient';
import SecretaryOperationsClient from '@/components/admin/SecretaryOperationsClient';
import SecretaryDocumentsPanel from '@/components/admin/SecretaryDocumentsPanel';

export default async function SecretaryDeskPage() {
  const supabase = await createClient();

  // 1. Verify Authentication
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return redirect('/login?message=Please+log+in+to+access+the+Secretary+Desk.');
  }

  // 2. Verify Secretary or Super/IT Authorization
  const { data: rolesData } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', user.id);

  const userRoles = rolesData?.map((r) => r.role) || [];
  const isAllowed =
    userRoles.includes('SECRETARY') ||
    userRoles.includes('IT_TEAM') ||
    userRoles.includes('IT_ADMIN') ||
    userRoles.includes('SUPER_ADMIN');

  if (!isAllowed) {
    return redirect('/portal?message=Access+Denied:+Secretary+privileges+required.');
  }

  // 3. Fetch Profiles, Role Assignments, Courses, Enrollments, Notices & Student Documents
  const [
    { data: profiles, error: profilesError },
    { data: userRoleRows },
    { data: coursesData },
    { data: enrollmentsData, error: enrollmentsError },
    { data: noticesData, error: noticesError },
    { data: documentsData },
  ] = await Promise.all([
    supabase.from('profiles').select('*').order('created_at', { ascending: false }),
    supabase.from('user_roles').select('user_id, role'),
    supabase.from('courses').select('id, title').order('title', { ascending: true }),
    supabase
      .from('enrollments')
      .select('id, user_id, course_id, status, created_at')
      .order('created_at', { ascending: false }),
    supabase
      .from('announcements')
      .select('id, title, body, audience, created_at')
      .order('created_at', { ascending: false }),
    supabase
      .from('student_documents')
      .select('*')
      .order('created_at', { ascending: false }),
  ]);

  const roleMap = new Map<string, string[]>();
  (userRoleRows || []).forEach((row: any) => {
    const existing = roleMap.get(row.user_id) || [];
    existing.push(row.role);
    roleMap.set(row.user_id, existing);
  });

  const enrichedProfiles = (profiles || []).map((p: any) => ({
    id: p.id,
    full_name: p.full_name || p.name || 'Unnamed Member',
    email: p.email || 'No email on profile',
    phone: p.phone || p.phone_number || '—',
    created_at: p.created_at || null,
    roles: roleMap.get(p.id) || ['STUDENT'],
  }));

  const studentCount = enrichedProfiles.filter((p) =>
    p.roles.includes('STUDENT')
  ).length;

  return (
    <div className="bg-slate-50 min-h-[calc(100vh-4rem)] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header Bar */}
        <div className="bg-[#661275] text-white p-6 sm:p-8 rounded-3xl shadow-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <span className="text-xs font-bold text-[#d4aa04] uppercase tracking-wider block mb-1">
              Administrative Operations • Registry, Enrollments &amp; Notices
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold">
              Secretary Desk
            </h1>
            <p className="text-xs text-purple-200 mt-1">
              Manage student directory records, course enrollments, official notices, and student documents.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/admin/tutors"
              className="bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition border border-white/10"
            >
              Tutor Desk →
            </Link>
            <Link
              href="/courses"
              className="bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition border border-white/10"
            >
              ← Courses
            </Link>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-1">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
              Registered Profiles
            </span>
            <p className="text-2xl font-bold text-[#661275]">
              {enrichedProfiles.length}
            </p>
          </div>
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-1">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
              Students
            </span>
            <p className="text-2xl font-bold text-[#661275]">
              {studentCount}
            </p>
          </div>
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-1">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
              Active Enrollments
            </span>
            <p className="text-2xl font-bold text-[#661275]">
              {enrollmentsData?.length ?? 0}
            </p>
          </div>
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-1">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
              Published Notices
            </span>
            <p className="text-2xl font-bold text-[#661275]">
              {noticesData?.length ?? 0}
            </p>
          </div>
        </div>

        {/* Issue Student Receipts & Completion Certificates */}
        <SecretaryDocumentsPanel
          members={enrichedProfiles.map((m) => ({
            id: m.id,
            full_name: m.full_name,
            email: m.email,
          }))}
          documents={documentsData || []}
          secretaryId={user.id}
        />

        {/* Course Enrollments & Official Notices */}
        <SecretaryOperationsClient
          members={enrichedProfiles.map((m) => ({
            id: m.id,
            full_name: m.full_name,
            email: m.email,
          }))}
          courses={coursesData || []}
          enrollments={enrollmentsData || []}
          notices={noticesData || []}
          currentUserId={user.id}
          missingEnrollmentsTable={Boolean(enrollmentsError)}
          missingNoticesTable={Boolean(noticesError)}
        />

        {/* Member & Student Directory */}
        {profilesError ? (
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 text-center text-rose-600 text-xs font-semibold">
            Could not load member profiles. Check RLS policies on <code>public.profiles</code>.
          </div>
        ) : (
          <SecretaryDirectoryClient members={enrichedProfiles} />
        )}
      </div>
    </div>
  );
}