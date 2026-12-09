import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import PortalNav from '@/components/portal/PortalNav';

export default async function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return redirect('/login?message=Please+log+in+to+access+the+portal.');
  }

  const { data: rolesData } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', user.id);

  const roles = (rolesData || []).map((r: any) => r.role);
  const isStaff = roles.some((r) =>
    ['IT_TEAM', 'TUTOR', 'SECRETARY', 'EXAM_OFFICER', 'TREASURER', 'MEDIA_TEAM', 'EVENT_COORDINATOR'].includes(r)
  );

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <PortalNav userEmail={user.email} isStaff={isStaff} />
      <div className="flex-1">{children}</div>
    </div>
  );
}