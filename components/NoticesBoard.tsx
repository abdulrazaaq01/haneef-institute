import { createClient } from '@/lib/supabase/server';

export type NoticeAudience = 'ALL' | 'STUDENTS' | 'STAFF';

export default async function NoticesBoard({
  audiences = ['ALL'],
}: {
  audiences?: NoticeAudience[];
}) {
  const supabase = await createClient();

  const { data: notices, error } = await supabase
    .from('announcements')
    .select('id, title, body, audience, created_at')
    .in('audience', audiences)
    .order('created_at', { ascending: false })
    .limit(5);

  if (error || !notices || notices.length === 0) {
    return null;
  }

  return (
    <section className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-[#661275]">Official Notices</h2>
        <span className="text-[11px] font-bold uppercase text-[#d4aa04]">Bulletin</span>
      </div>

      <div className="space-y-2.5">
        {notices.map((notice) => (
          <div
            key={notice.id}
            className="p-4 rounded-2xl bg-slate-50 border border-gray-100 space-y-1"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-gray-800">{notice.title}</h3>
              <span className="px-2 py-0.5 rounded-md bg-purple-100 text-[#661275] font-bold text-[10px]">
                {notice.audience}
              </span>
            </div>
            <p className="text-xs text-gray-600 whitespace-pre-line">{notice.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}