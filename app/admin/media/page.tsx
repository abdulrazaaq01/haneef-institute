import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import MediaEventsManager from '@/components/admin/MediaEventsManager';
import MediaStudioClient from '@/components/admin/MediaStudioClient';
import CollapsibleSection from '@/components/admin/CollapsibleSection';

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
    <div className="py-6 space-y-6">
      {/* Desk Header */}
      <div className="bg-[#661275] text-white p-6 sm:p-8 rounded-3xl shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="inline-block px-3 py-1 bg-[#d4aa04] text-[#661275] text-xs font-bold rounded-full uppercase tracking-wider mb-2">
            Media Studio
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold">Digital Assets &amp; Events CMS</h1>
          <p className="text-purple-200 text-xs sm:text-sm mt-1">
            Edit public events directly on the front end and manage studio media assets.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/media-approval"
            className="bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-4 py-2 rounded-xl border border-white/20 transition"
          >
            Approvals Queue →
          </Link>
          <div className="bg-white/10 px-4 py-2 rounded-xl border border-white/20 text-xs font-semibold">
            Status: <span className="text-[#d4aa04]">Studio Online</span>
          </div>
        </div>
      </div>

      {/* Front-End Public Events Editor */}
      <CollapsibleSection
        title="Public Events Manager"
        subtitle="Create, update, and publish public institute events"
        badge={eventsData?.length ?? 0}
        defaultOpen={true}
      >
        <MediaEventsManager initialEvents={eventsData || []} />
      </CollapsibleSection>

      {/* Media Asset Library */}
      <CollapsibleSection
        title="Media Asset Library"
        subtitle="Manage studio media files, banners, and visual assets"
        defaultOpen={false}
      >
        <MediaStudioClient />
      </CollapsibleSection>
    </div>
  );
}