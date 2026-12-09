'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { updatePassword } from '@/app/actions/auth';

export default function ResetPasswordPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ success: boolean; text: string } | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    const formData = new FormData(e.currentTarget);
    const password = formData.get('password') as string;
    const confirmPassword = formData.get('confirmPassword') as string;

    if (password !== confirmPassword) {
      setLoading(false);
      setMessage({ success: false, text: 'Passwords do not match.' });
      return;
    }

    const res = await updatePassword(formData);

    if (res.success) {
      router.push('/login?message=Password+updated+successfully.+Please+log+in+with+your+new+credentials.');
    } else {
      setLoading(false);
      setMessage({ success: false, text: res.message });
    }
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full bg-white p-8 rounded-3xl shadow-xl border border-gray-100 space-y-6">
        <div className="text-center space-y-2">
          <span className="inline-block px-3 py-1 bg-[#d4aa04]/20 text-[#661275] text-xs font-bold rounded-full uppercase tracking-wider">
            Security
          </span>
          <h1 className="text-2xl font-bold text-[#661275]">Set New Password</h1>
          <p className="text-gray-500 text-sm">
            Enter your new password below to update your account access.
          </p>
        </div>

        {message && (
          <div className={`p-3 rounded-xl text-xs font-semibold ${
            message.success ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'
          }`}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
              New Password
            </label>
            <input
              name="password"
              type="password"
              required
              placeholder="••••••••"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#661275]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
              Confirm New Password
            </label>
            <input
              name="confirmPassword"
              type="password"
              required
              placeholder="••••••••"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#661275]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#661275] hover:bg-[#520e5e] text-white font-bold text-sm py-3 rounded-xl shadow transition disabled:opacity-50"
          >
            {loading ? 'Updating Password...' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
}