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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const profileRef = useRef<HTMLDivElement>(null);
  const moreRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const supabase = createClient();

    async function getUser() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setUser(user);
      setLoading(false);
    }

    getUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (profileRef.current && !profileRef.current.contains(target)) {
        setProfileOpen(false);
      }
      if (moreRef.current && !moreRef.current.contains(target)) {
        setMoreOpen(false);
      }
      if (headerRef.current && !headerRef.current.contains(target)) {
        setMobileMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const closeAllMenus = () => {
    setProfileOpen(false);
    setMoreOpen(false);
    setMobileMenuOpen(false);
  };

  return (
    <header ref={headerRef} className="sticky top-0 z-50 bg-[#661275] text-white shadow-md">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between min-h-16 py-2 gap-2">
          {/* Logo & Brand Name */}
          <Link
            href="/"
            onClick={closeAllMenus}
            className="flex items-center gap-2.5 sm:gap-3 group min-w-0"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center overflow-hidden shrink-0 group-hover:scale-105 transition-transform">
              <img
                src="/HANEEF LOGO.png"
                alt={`${SITE_CONFIG.name} Logo`}
                className="w-full h-full object-contain p-0.5"
              />
            </div>
            <div className="flex flex-col justify-center min-w-0">
              <span className="font-bold text-sm sm:text-lg tracking-tight leading-snug text-white truncate">
                {SITE_CONFIG.name}
              </span>
              <span className="text-[9px] sm:text-[10px] text-purple-200 tracking-wider uppercase font-medium leading-tight mt-0.5 line-clamp-1 sm:line-clamp-none">
                A Community of Sincere Believers
              </span>
            </div>
          </Link>

          {/* Desktop Primary Nav Links */}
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
                type="button"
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
                  <Link
                    href="/portal"
                    onClick={() => setMoreOpen(false)}
                    className="block px-4 py-2 hover:bg-purple-50 text-[#661275] font-bold"
                  >
                    🎓 Student Portal
                  </Link>
                  <div className="border-t border-gray-100 my-1" />
                  <Link href="/about" onClick={() => setMoreOpen(false)} className="block px-4 py-2 hover:bg-purple-50 text-gray-700">
                    About
                  </Link>
                  <Link href="/contact" onClick={() => setMoreOpen(false)} className="block px-4 py-2 hover:bg-purple-50 text-gray-700">
                    Contact
                  </Link>
                  <Link href="/events" onClick={() => setMoreOpen(false)} className="block px-4 py-2 hover:bg-purple-50 text-gray-700">
                    Events
                  </Link>
                  <Link href="/join-team" onClick={() => setMoreOpen(false)} className="block px-4 py-2 hover:bg-purple-50 text-gray-700">
                    Publish on Haneef
                  </Link>
                  <Link href="/careers" onClick={() => setMoreOpen(false)} className="block px-4 py-2 hover:bg-purple-50 text-gray-700">
                    Careers
                  </Link>
                  <Link href="/volunteer" onClick={() => setMoreOpen(false)} className="block px-4 py-2 hover:bg-purple-50 text-gray-700">
                    Volunteer
                  </Link>
                </div>
              )}
            </div>
          </nav>

          {/* Right Actions: Donate Button, Profile Icon & Mobile Menu Toggle */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              href="/donate"
              onClick={closeAllMenus}
              className="bg-[#d4aa04] hover:bg-[#b89403] text-[#661275] font-bold text-[11px] sm:text-xs uppercase px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl shadow transition"
            >
              Donate
            </Link>

            {/* Profile Dropdown Popup */}
            {!loading && (
              <div className="relative" ref={profileRef}>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(!profileOpen);
                    setMoreOpen(false);
                    setMobileMenuOpen(false);
                  }}
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-blue-100 border border-purple-600 text-white flex items-center justify-center font-bold text-sm shadow hover:bg-purple-700 focus:outline-none transition"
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

            {/* Mobile Hamburger / Close Button */}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(!mobileMenuOpen);
                setProfileOpen(false);
                setMoreOpen(false);
              }}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              className="md:hidden w-9 h-9 rounded-xl bg-purple-900/60 hover:bg-purple-900 flex items-center justify-center text-white focus:outline-none transition"
            >
              {mobileMenuOpen ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <nav className="md:hidden border-t border-purple-500/30 py-3 space-y-1 text-sm font-medium">
            <Link href="/" onClick={closeAllMenus} className="block px-3 py-2 rounded-xl hover:bg-purple-900/50 hover:text-[#d4aa04]">
              Home
            </Link>
            <Link href="/courses" onClick={closeAllMenus} className="block px-3 py-2 rounded-xl hover:bg-purple-900/50 hover:text-[#d4aa04]">
              Courses
            </Link>
            <Link href="/read" onClick={closeAllMenus} className="block px-3 py-2 rounded-xl hover:bg-purple-900/50 hover:text-[#d4aa04]">
              Read
            </Link>
            <Link href="/watch" onClick={closeAllMenus} className="block px-3 py-2 rounded-xl hover:bg-purple-900/50 hover:text-[#d4aa04]">
              Watch
            </Link>

            <div className="pt-2 mt-2 border-t border-purple-500/30 space-y-1 text-xs">
              <div className="px-3 py-1 text-[10px] uppercase tracking-wider text-purple-200 font-semibold">
                More
              </div>
              <Link href="/portal" onClick={closeAllMenus} className="block px-3 py-2 rounded-xl bg-purple-900/40 text-[#f3d147] font-bold">
                🎓 Student Portal
              </Link>
              <Link href="/about" onClick={closeAllMenus} className="block px-3 py-2 rounded-xl hover:bg-purple-900/50 text-purple-100">
                About
              </Link>
              <Link href="/contact" onClick={closeAllMenus} className="block px-3 py-2 rounded-xl hover:bg-purple-900/50 text-purple-100">
                Contact
              </Link>
              <Link href="/events" onClick={closeAllMenus} className="block px-3 py-2 rounded-xl hover:bg-purple-900/50 text-purple-100">
                Events
              </Link>
              <Link href="/join-team" onClick={closeAllMenus} className="block px-3 py-2 rounded-xl hover:bg-purple-900/50 text-purple-100">
                Publish on Haneef
              </Link>
              <Link href="/careers" onClick={closeAllMenus} className="block px-3 py-2 rounded-xl hover:bg-purple-900/50 text-purple-100">
                Careers
              </Link>
              <Link href="/volunteer" onClick={closeAllMenus} className="block px-3 py-2 rounded-xl hover:bg-purple-900/50 text-purple-100">
                Volunteer
              </Link>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}