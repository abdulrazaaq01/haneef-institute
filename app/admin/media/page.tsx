import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import MediaEventsManager from '@/components/admin/MediaEventsManager';
import MediaStudioClient from '@/components/admin/MediaStudioClient';

export default async function MediaStudioPage() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return redirect('/login?message=Please+log+in+to+access+the+Media+Studio.');
  }

  const { data: rolesData } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', user.id);

  const userRoles = (rolesData || []).map((r: any) => r.role);
  const isAllowed =
    userRoles.includes('MEDIA') ||
    userRoles.includes('MEDIA_TEAM') ||
    userRoles.includes('IT_TEAM') ||
    userRoles.includes('IT_ADMIN') ||
    userRoles.includes('SUPER_ADMIN');

  if (!isAllowed) {
    return redirect('/portal?message=Access+Denied:+Media+Studio+privileges+required.');
  }

  const { data: eventsData } = await supabase
    .from('events')
    .select('*')
    .order('created_at', { ascending: false });

  return (
    <div className="bg-slate-50 min-h-[calc(100vh-4rem)] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-10">
        {/* Desk Header */}
        <div className="bg-[#661275] text-white p-8 sm:p-10 rounded-3xl shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <span className="inline-block px-3 py-1 bg-[#d4aa04] text-[#661275] text-xs font-bold rounded-full uppercase tracking-wider mb-2">
              Media Studio
            </span>
            <h1 className="text-3xl font-bold">Digital Assets &amp; Events CMS</h1>
            <p className="text-purple-200 text-sm mt-1">
              Edit public events directly on the front end and manage studio media assets.
            </p>
          </div>
          <div className="bg-white/10 px-4 py-2 rounded-xl border border-white/20 text-xs font-semibold">
            Status: <span className="text-[#d4aa04]">Studio Online</span>
          </div>
        </div>

        {/* Front-End Public Events Editor */}
        <MediaEventsManager initialEvents={eventsData || []} />

        {/* Existing Media Asset Library */}
        <MediaStudioClient />
      </div>
    </div>
  );
}