'use client';

import { useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { signup } from '@/app/actions/auth';

function SignupFormContent() {
  const searchParams = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);

  const rawError = searchParams.get('error');
  const errorMessage = rawError && rawError !== '{}' && rawError !== '[object Object]' ? rawError : null;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white p-8 rounded-3xl border border-gray-100 shadow-xl space-y-6">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <span className="inline-block px-3 py-1 bg-[#d4aa04]/20 text-[#661275] text-xs font-bold rounded-full uppercase tracking-wider">
            Haneef Institute
          </span>
          <h1 className="text-2xl font-bold text-[#661275]">Create an Account</h1>
          <p className="text-xs text-gray-500">
            Join the platform to access public resources and enroll in courses.
          </p>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold rounded-xl text-center">
            {errorMessage}
          </div>
        )}

        {/* Signup Form */}
        <form action={signup} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
              Full Name
            </label>
            <input
              type="text"
              name="fullName"
              required
              placeholder="e.g. Abdul Ahad"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-[#661275] focus:outline-none text-gray-800"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
              Email Address
            </label>
            <input
              type="email"
              name="email"
              required
              placeholder="abdulahad@example.com"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-[#661275] focus:outline-none text-gray-800"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                required
                minLength={6}
                placeholder="••••••••"
                className="w-full px-4 py-2.5 pr-12 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-[#661275] focus:outline-none text-gray-800"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none text-xs font-medium select-none"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-[#661275] hover:bg-[#520e5e] text-white font-bold text-sm py-3 rounded-xl shadow transition mt-2 cursor-pointer"
          >
            Create Account
          </button>
        </form>

        {/* Footer Link */}
        <div className="text-center text-xs text-gray-500 pt-2 border-t border-gray-100">
          Already have an account?{' '}
          <Link href="/login" className="font-bold text-[#661275] hover:underline">
            Log In
          </Link>
        </div>

      </div>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-slate-50 text-xs text-gray-500">Loading signup...</div>}>
      <SignupFormContent />
    </Suspense>
  );
}