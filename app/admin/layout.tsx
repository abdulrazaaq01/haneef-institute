import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import AdminSidebar from '@/components/admin/AdminSidebar';
import NoticesBoard from '@/components/NoticesBoard';
import CollapsibleSection from '@/components/admin/CollapsibleSection';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  // 1. Verify Authentication
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return redirect('/login?message=Please+log+in+to+access+the+admin+portal.');
  }

  // 2. Fetch User Roles for Sidebar & Layout Security
  const { data: rolesData } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', user.id);

  const userRoles = rolesData?.map((r) => r.role) || [];
  const isSuperAdmin =
    userRoles.includes('SUPER_ADMIN') ||
    userRoles.includes('IT_ADMIN') ||
    userRoles.includes('IT_TEAM');

  const hasStaffRole =
    isSuperAdmin ||
    userRoles.includes('SECRETARY') ||
    userRoles.includes('TUTOR') ||
    userRoles.includes('EXAMS_OFFICER') ||
    userRoles.includes('TREASURER') ||
    userRoles.includes('MEDIA');

  if (!hasStaffRole) {
    return redirect('/portal?message=Access+Denied:+Staff+privileges+required.');
  }

  return (
    <div className="flex flex-col md:flex-row min-h-[calc(100vh-4rem)] bg-slate-50">
      <AdminSidebar userRoles={userRoles} userName={user.email} />
      <main className="flex-1 min-w-0 overflow-x-clip">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6">
          <CollapsibleSection
            title="Staff & Institute Notices"
            subtitle="Announcements for ALL and STAFF audiences"
            defaultOpen={false}
          >
            <NoticesBoard audiences={['ALL', 'STAFF']} />
          </CollapsibleSection>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10">
          {children}
        </div>
      </main>
    </div>
  );
}