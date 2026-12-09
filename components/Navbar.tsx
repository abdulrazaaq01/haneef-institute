'use client';

import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { SITE_CONFIG } from '@/lib/constants';
import { createClient } from '@/lib/supabase/client';
import { logout } from '@/app/actions/auth';
import { User } from '@supabase/supabase-js';

export default function Navbar() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [profileOpen, setProfileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  const profileRef = useRef<HTMLDivElement>(null);
  const moreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const supabase = createClient();

    async function getUser() {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
      setLoading(false);
    }

    getUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Close dropdowns when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
      if (moreRef.current && !moreRef.current.contains(event.target as Node)) {
        setMoreOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-50 bg-[#661275] text-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Brand Name */}
          <Link href="/" className="flex items-center space-x-3 group">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center overflow-hidden  group-hover:scale-105 transition-transform">
              <img
               src="/HANEEF LOGO.png"
               alt={`${SITE_CONFIG.name} Logo`} 
               className="w-11-full object-contain p-1"
               />

            </div>
            <div>
              <span className="font-bold text-lg tracking-tight block leading-none">
                {SITE_CONFIG.name}
              </span>
              <span className="text-[10px] text-purple-200 tracking-wider uppercase font-medium">
                A Community of Sincere Believers
              </span>
            </div>
          </Link>

          {/* Primary Nav Links */}
          <nav className="hidden md:flex items-center space-x-6 text-sm font-medium">
            <Link href="/" className="hover:text-[#d4aa04] transition-colors">
              Home
            </Link>
            <Link href="/courses" className="hover:text-[#d4aa04] transition-colors">
              Courses
            </Link>
            <Link href="/read" className="hover:text-[#d4aa04] transition-colors">
              Read
            </Link>
            <Link href="/watch" className="hover:text-[#d4aa04] transition-colors">
              Watch
            </Link>

            {/* More Dropdown Menu */}
            <div className="relative" ref={moreRef}>
              <button
                onClick={() => {
                  setMoreOpen(!moreOpen);
                  setProfileOpen(false);
                }}
                className="flex items-center space-x-1 hover:text-[#d4aa04] transition-colors focus:outline-none"
              >
                <span>More</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {moreOpen && (
  <div className="absolute left-0 mt-2 w-52 bg-white text-gray-800 rounded-2xl shadow-xl border border-gray-100 py-2 z-50 text-xs font-medium">
    <Link href="/portal" onClick={() => setMoreOpen(false)} className="block px-4 py-2 hover:bg-purple-50 text-[#661275] font-bold">🎓 Student Portal</Link>
    <div className="border-t border-gray-100 my-1"></div>
    <Link href="/about" onClick={() => setMoreOpen(false)} className="block px-4 py-2 hover:bg-purple-50 text-gray-700">About</Link>
    <Link href="/contact" onClick={() => setMoreOpen(false)} className="block px-4 py-2 hover:bg-purple-50 text-gray-700">Contact</Link>
    <Link href="/events" onClick={() => setMoreOpen(false)} className="block px-4 py-2 hover:bg-purple-50 text-gray-700">Events</Link>
    <Link href="/join-team" onClick={() => setMoreOpen(false)} className="block px-4 py-2 hover:bg-purple-50 text-gray-700">Publish on Haneef</Link>
    <Link href="/careers" onClick={() => setMoreOpen(false)} className="block px-4 py-2 hover:bg-purple-50 text-gray-700">Careers</Link>
    <Link href="/volunteer" onClick={() => setMoreOpen(false)} className="block px-4 py-2 hover:bg-purple-50 text-gray-700">Volunteer</Link>
  </div>
)}
            </div>
          </nav>

          {/* Right Actions: Donate Button & Profile Icon Popup */}
          <div className="flex items-center space-x-4">
            <Link
              href="/donate"
              className="bg-[#d4aa04] hover:bg-[#b89403] text-[#661275] font-bold text-xs uppercase px-4 py-2 rounded-xl shadow transition"
            >
              Donate
            </Link>

            {/* Profile Dropdown Popup */}
            {!loading && (
              <div className="relative" ref={profileRef}>
                <button
                  onClick={() => {
                    setProfileOpen(!profileOpen);
                    setMoreOpen(false);
                  }}
                  className="w-10 h-10 rounded-full bg-blue-100 border border-purple-600 text-white flex items-center justify-center font-bold text-sm shadow hover:bg-purple-700 focus:outline-none transition"
                  title="Profile Menu"
                >
                  
                  👤
                </button>

                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white text-gray-800 rounded-2xl shadow-xl border border-gray-100 py-2 z-50 text-xs font-medium">
                    {user ? (
                      <>
                        <div className="px-4 py-2 border-b border-gray-100 text-[11px] text-gray-500 truncate">
                          {user.email}
                        </div>
                        <Link
                          href="/portal"
                          onClick={() => setProfileOpen(false)}
                          className="block px-4 py-2.5 hover:bg-purple-50 text-[#661275] font-bold"
                        >
                          📂 Portal Dashboard
                        </Link>
                        <form action={logout}>
                          <button
                            type="submit"
                            className="w-full text-left px-4 py-2.5 hover:bg-rose-50 text-rose-600 font-bold"
                          >
                            🚪 Log Out
                          </button>
                        </form>
                      </>
                    ) : (
                      <>
                        <Link
                          href="/login"
                          onClick={() => setProfileOpen(false)}
                          className="block px-4 py-2.5 hover:bg-purple-50 text-gray-700 font-semibold"
                        >
                          🔑 Log In
                        </Link>
                        <Link
                          href="/signup"
                          onClick={() => setProfileOpen(false)}
                          className="block px-4 py-2.5 hover:bg-purple-50 text-[#661275] font-bold"
                        >
                          ✨ Sign Up
                        </Link>
                      </>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

        </div>
      </div>
    </header>
  );
}