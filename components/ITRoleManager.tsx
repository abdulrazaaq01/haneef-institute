'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';

const ROLE_ENUM_OPTIONS = [
  'IT_TEAM',
  'TUTOR',
  'EXAM_OFFICER',
  'TREASURER',
  'MEDIA_TEAM',
  'EVENT_COORDINATOR',
  'SECRETARY',
  'STUDENT',
] as const;

interface ProfileOption {
  id: string;
  email: string | null;
  full_name: string | null;
}

export default function ITRoleManager({
  profiles,
}: {
  profiles: ProfileOption[];
}) {
  const supabase = createClient();
  const router = useRouter();

  const [selectedUserId, setSelectedUserId] = useState(profiles[0]?.id || '');
  const [selectedRole, setSelectedRole] = useState<string>('TUTOR');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const handleAssignRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserId || !selectedRole) return;

    setSubmitting(true);
    setFeedback(null);

    try {
      const { error } = await supabase
        .from('user_roles')
        .insert({
          user_id: selectedUserId,
          role: selectedRole,
        });

      if (error) {
        if (error.code === '23505') {
          setFeedback({ ok: false, msg: 'This user already has that role assigned.' });
        } else {
          throw error;
        }
      } else {
        setFeedback({ ok: true, msg: `Assigned ${selectedRole} successfully.` });
        router.refresh();
      }
    } catch (err: any) {
      setFeedback({ ok: false, msg: err?.message || 'Could not assign role.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 space-y-4">
      <div>
        <h2 className="text-base font-bold text-[#661275]">Assign Staff or Student Role</h2>
        <p className="text-xs text-gray-400">
          Select a registered account and assign a role without opening the database.
        </p>
      </div>

      {feedback && (
        <div
          className={`p-3 rounded-xl text-xs font-semibold border ${
            feedback.ok
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-rose-50 text-rose-800 border-rose-200'
          }`}
        >
          {feedback.msg}
        </div>
      )}

      <form onSubmit={handleAssignRole} className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
        <div>
          <label className="block text-xs font-bold uppercase text-gray-500 mb-1">
            Account (Profile)
          </label>
          <select
            value={selectedUserId}
            onChange={(e) => setSelectedUserId(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs font-medium bg-white text-gray-700"
          >
            {profiles.map((p) => (
              <option key={p.id} value={p.id}>
                {p.email || p.full_name || p.id}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-gray-500 mb-1">
            Role
          </label>
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs font-semibold bg-white text-gray-700"
          >
            {ROLE_ENUM_OPTIONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          disabled={submitting || !selectedUserId}
          className="w-full bg-[#661275] hover:bg-[#520e5e] text-white font-bold text-xs py-3 px-4 rounded-xl transition disabled:opacity-50"
        >
          {submitting ? 'Assigning...' : 'Assign Role'}
        </button>
      </form>
    </div>
  );
}