import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import SecretaryDirectoryClient from '@/components/admin/SecretaryDirectoryClient';
import SecretaryOperationsClient from '@/components/admin/SecretaryOperationsClient';
import SecretaryDocumentsPanel from '@/components/admin/SecretaryDocumentsPanel';
import CollapsibleSection from '@/components/admin/CollapsibleSection';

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

  const compactMembers = enrichedProfiles.map((m) => ({
    id: m.id,
    full_name: m.full_name,
    email: m.email,
  }));

  return (
    <div className="py-6 space-y-6">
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
        <div className="flex flex-wrap items-center gap-2.5">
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

      {/* Summary Cards (2x2 on phones/tablets, 4x1 on desktop) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-5 sm:p-6 rounded-3xl border border-gray-100 shadow-sm space-y-1">
          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
            Registered Profiles
          </span>
          <p className="text-2xl font-bold text-[#661275]">
            {enrichedProfiles.length}
          </p>
        </div>
        <div className="bg-white p-5 sm:p-6 rounded-3xl border border-gray-100 shadow-sm space-y-1">
          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
            Students
          </span>
          <p className="text-2xl font-bold text-[#661275]">
            {studentCount}
          </p>
        </div>
        <div className="bg-white p-5 sm:p-6 rounded-3xl border border-gray-100 shadow-sm space-y-1">
          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
            Active Enrollments
          </span>
          <p className="text-2xl font-bold text-[#661275]">
            {enrollmentsData?.length ?? 0}
          </p>
        </div>
        <div className="bg-white p-5 sm:p-6 rounded-3xl border border-gray-100 shadow-sm space-y-1">
          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
            Published Notices
          </span>
          <p className="text-2xl font-bold text-[#661275]">
            {noticesData?.length ?? 0}
          </p>
        </div>
      </div>

      {/* Section 1: Course Enrollments & Official Notices (Open by default) */}
      <CollapsibleSection
        title="Course Enrollments & Official Notices"
        subtitle="Enroll students into courses and publish institute announcements"
        badge={(enrollmentsData?.length ?? 0) + (noticesData?.length ?? 0)}
        defaultOpen={true}
      >
        <SecretaryOperationsClient
          members={compactMembers}
          courses={coursesData || []}
          enrollments={enrollmentsData || []}
          notices={noticesData || []}
          currentUserId={user.id}
          missingEnrollmentsTable={Boolean(enrollmentsError)}
          missingNoticesTable={Boolean(noticesError)}
        />
      </CollapsibleSection>

      {/* Section 2: Receipts & Completion Certificates */}
      <CollapsibleSection
        title="Student Receipts & Completion Certificates"
        subtitle="Issue and track official student payment receipts and certificates"
        badge={documentsData?.length ?? 0}
        defaultOpen={false}
      >
        <SecretaryDocumentsPanel
          members={compactMembers}
          documents={documentsData || []}
          secretaryId={user.id}
        />
      </CollapsibleSection>

      {/* Section 3: Member & Student Directory */}
      <CollapsibleSection
        title="Member & Student Directory"
        subtitle="Search registered profiles, contact info, and assigned roles"
        badge={enrichedProfiles.length}
        defaultOpen={false}
      >
        {profilesError ? (
          <div className="p-4 text-center text-rose-600 text-xs font-semibold">
            Could not load member profiles. Check RLS policies on <code>public.profiles</code>.
          </div>
        ) : (
          <SecretaryDirectoryClient members={enrichedProfiles} />
        )}
      </CollapsibleSection>
    </div>
  );
}