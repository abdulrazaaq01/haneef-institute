'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';

export interface UserProfileData {
  id: string;
  email: string;
  full_name: string;
  avatar_url: string | null;
  bio: string;
}

export default function ProfileEditorClient({
  profile,
}: {
  profile: UserProfileData;
}) {
  const supabase = createClient();
  const router = useRouter();

  const [fullName, setFullName] = useState(profile.full_name || '');
  const [bio, setBio] = useState(profile.bio || '');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(profile.avatar_url);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const initials = (fullName || profile.email || 'U')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setMessage({ ok: false, text: 'Please select a valid image file (PNG, JPG, or WebP).' });
      return;
    }

    if (file.size > 3 * 1024 * 1024) {
      setMessage({ ok: false, text: 'Image must be smaller than 3 MB.' });
      return;
    }

    setUploading(true);
    setMessage(null);

    const ext = file.name.split('.').pop() || 'png';
    const filePath = `${profile.id}/avatar-${Date.now()}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(filePath, file, { upsert: true });

    if (uploadError) {
      setUploading(false);
      setMessage({ ok: false, text: uploadError.message });
      return;
    }

    const { data: publicUrlData } = supabase.storage
      .from('avatars')
      .getPublicUrl(filePath);

    const newUrl = publicUrlData.publicUrl;

    const { error: updateError } = await supabase
      .from('profiles')
      .upsert({
        id: profile.id,
        email: profile.email,
        full_name: fullName.trim() || null,
        bio: bio.trim(),
        avatar_url: newUrl,
      });

    setUploading(false);
    if (updateError) {
      setMessage({ ok: false, text: updateError.message });
    } else {
      setAvatarUrl(newUrl);
      setMessage({ ok: true, text: 'Profile picture updated and visible across the institute!' });
      router.refresh();
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    const { error } = await supabase.from('profiles').upsert({
      id: profile.id,
      email: profile.email,
      full_name: fullName.trim() || null,
      bio: bio.trim(),
      avatar_url: avatarUrl,
    });

    setSaving(false);
    if (error) {
      setMessage({ ok: false, text: error.message });
    } else {
      setMessage({ ok: true, text: 'Profile details and bio saved!' });
      router.refresh();
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row items-center gap-5 pb-6 border-b border-gray-100">
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt={fullName || 'Profile picture'}
            className="w-24 h-24 rounded-full object-cover border-4 border-[#d4aa04]/40 shadow-sm"
          />
        ) : (
          <div className="w-24 h-24 rounded-full bg-[#661275] text-white flex items-center justify-center text-2xl font-bold border-4 border-[#d4aa04]/40">
            {initials}
          </div>
        )}

        <div className="text-center sm:text-left space-y-2">
          <h2 className="text-lg font-bold text-[#661275]">
            {fullName || 'Haneef Institute Member'}
          </h2>
          <p className="text-xs text-gray-400">{profile.email}</p>

          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-[#661275] text-xs font-bold cursor-pointer transition">
            <span>{uploading ? 'Uploading Photo...' : 'Upload Profile Picture'}</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleAvatarUpload}
              disabled={uploading}
              className="hidden"
            />
          </label>
          <p className="text-[11px] text-gray-400">
            JPG, PNG, or WebP up to 3 MB. Visible to fellow students and staff.
          </p>
        </div>
      </div>

      {message && (
        <div
          className={`p-3.5 rounded-2xl text-xs font-semibold border ${
            message.ok
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-rose-50 text-rose-800 border-rose-200'
          }`}
        >
          {message.text}
        </div>
      )}

      <form onSubmit={handleSaveProfile} className="space-y-4">
        <div>
          <label className="block text-[11px] font-bold uppercase text-gray-500 mb-1">
            Full Name
          </label>
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Enter your full name"
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs"
          />
        </div>

        <div>
          <div className="flex justify-between items-center mb-1">
            <label className="text-[11px] font-bold uppercase text-gray-500">
              Short Bio
            </label>
            <span className="text-[11px] text-gray-400">{bio.length}/240</span>
          </div>
          <textarea
            rows={3}
            maxLength={240}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Share a brief introduction, study focus, or teaching background..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="bg-[#661275] hover:bg-[#520e5e] text-white font-bold text-xs py-3 px-6 rounded-xl transition disabled:opacity-50"
        >
          {saving ? 'Saving Profile...' : 'Save Profile & Bio'}
        </button>
      </form>
    </div>
  );
}