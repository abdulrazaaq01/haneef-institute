'use client';

import { useState, use } from 'react';
import Link from 'next/link';
import { login } from '@/app/actions/auth';

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ message?: string; error?: string }>;
}) {
  const params = use(searchParams);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white p-8 rounded-3xl border border-gray-100 shadow-xl space-y-6">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <span className="inline-block px-3 py-1 bg-[#d4aa04]/20 text-[#661275] text-xs font-bold rounded-full uppercase tracking-wider">
            Haneef Institute
          </span>
          <h1 className="text-2xl font-bold text-[#661275]">Welcome Back</h1>
          <p className="text-xs text-gray-500">
            Log in to access your dashboard and account settings.
          </p>
        </div>

        {/* Success Message Banner (e.g. After Logout) */}
        {params.message && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold rounded-xl text-center">
            {params.message}
          </div>
        )}

        {/* Error Alert */}
        {params.error && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold rounded-xl text-center">
            {params.error}
          </div>
        )}

        {/* Login Form */}
        <form action={login} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
              Email Address
            </label>
            <input
              type="email"
              name="email"
              required
              placeholder="abdulahad@example.com"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-[#661275] focus:outline-none"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-xs font-bold text-gray-700 uppercase">
                Password
              </label>
              <Link
                href="/forgot-password"
                className="text-xs text-[#661275] font-semibold hover:underline"
              >
                Forgot password?
              </Link>
            </div>

            {/* Password Input with Show/Hide Toggle */}
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                required
                placeholder="••••••••"
                className="w-full px-4 py-2.5 pr-12 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-[#661275] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none text-xs font-medium select-none"
              >
                {showPassword ? '🙈 Hide' : '👁️ Show'}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-[#661275] hover:bg-[#520e5e] text-white font-bold text-sm py-3 rounded-xl shadow transition"
          >
            Log In
          </button>
        </form>

        {/* Footer Link */}
        <div className="text-center text-xs text-gray-500 pt-2 border-t border-gray-100">
          Don't have an account yet?{' '}
          <Link href="/signup" className="font-bold text-[#661275] hover:underline">
            Sign Up
          </Link>
        </div>

      </div>
    </div>
  );
}