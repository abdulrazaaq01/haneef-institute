import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import ProfileEditorClient from '@/components/profile/ProfileEditorClient';

export default async function ProfilePage() {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return redirect('/login?message=Please+log+in+to+manage+your+profile.');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, email, full_name, avatar_url, bio')
    .eq('id', user.id)
    .maybeSingle();

  return (
    <div className="bg-slate-50 min-h-[calc(100vh-4rem)] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="bg-[#661275] text-white p-6 sm:p-8 rounded-3xl shadow-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <span className="text-xs font-bold text-[#d4aa04] uppercase tracking-wider block mb-1">
              Member Identity
            </span>
            <h1 className="text-2xl font-bold">My Profile</h1>
            <p className="text-xs text-purple-200 mt-1">
              Customize your profile photo and bio visible to classmates and instructors.
            </p>
          </div>
          <div className="flex gap-2">
            <Link
              href="/portal/members"
              className="bg-[#d4aa04] text-[#661275] text-xs font-bold px-4 py-2.5 rounded-xl transition"
            >
              Community Directory
            </Link>
            <Link
              href="/portal"
              className="bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition border border-white/10"
            >
              ← Portal
            </Link>
          </div>
        </div>

        <ProfileEditorClient
          profile={{
            id: user.id,
            email: profile?.email || user.email || '',
            full_name: profile?.full_name || '',
            avatar_url: profile?.avatar_url || null,
            bio: profile?.bio || '',
          }}
        />
      </div>
    </div>
  );
}