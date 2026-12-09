'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { SITE_CONFIG } from '@/lib/constants';

export default function Footer() {
  const pathname = usePathname();
  const isHome = pathname === '/';

  return (
    <footer className="bg-[#661275] text-white border-t-4 border-[#d4aa04] pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-8 border-b border-purple-800">
          
          {/* Col 1: Brand Info & Optional Membership CTA */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center space-x-2">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center overflow-hidden  group-hover:scale-105 transition-transform">
              <img
               src="/HANEEF LOGO.png"
               alt={`${SITE_CONFIG.name} Logo`} 
               className="w-11-full object-contain p-1"
               />
              </div>
              <span className="font-bold text-lg">{SITE_CONFIG.name}</span>
            </div>
            <p className="text-xs text-purple-200 leading-relaxed">
              Nurturing truths and a lifelong mentorship.
            </p>
            
            {/* Display button only if on the home page */}
            {isHome && (
              <div className="pt-2">
                <Link
                  href="/signup"
                  className="inline-block bg-[#d4aa04] hover:bg-[#c39b03] text-[#661275] font-bold text-xs uppercase tracking-wider py-2.5 px-4 rounded-xl shadow-md transition-all duration-200 text-center"
                >
                  Become a Member
                </Link>
              </div>
            )}
          </div>

          {/* Col 2: Quick Links */}
          <div>
            <h4 className="text-[#d4aa04] font-bold text-sm uppercase tracking-wider mb-3">
              Navigation
            </h4>
            <ul className="space-y-2 text-sm text-purple-100">
              <li><Link href="/" className="hover:underline">Home</Link></li>
              <li><Link href="/courses" className="hover:underline">All Courses</Link></li>
              <li><Link href="/about" className="hover:underline">About Us</Link></li>
              <li><Link href="/signup" className="hover:underline">Student Registration</Link></li>
            </ul>
          </div>

          {/* Col 3: Direct Contact */}
          <div>
            <h4 className="text-[#d4aa04] font-bold text-sm uppercase tracking-wider mb-3">
              Direct Reach
            </h4>
            <ul className="space-y-2 text-sm text-purple-100">
              <li>Line: <a href={`tel:${SITE_CONFIG.contact.phoneFormatted}`} className="font-semibold hover:underline">{SITE_CONFIG.contact.phone}</a></li>
              <li>Email: <a href={`mailto:${SITE_CONFIG.contact.email}`} className="font-semibold hover:underline">{SITE_CONFIG.contact.email}</a></li>
            </ul>
          </div>

          {/* Col 4: Community Links */}
          <div>
            <h4 className="text-[#d4aa04] font-bold text-sm uppercase tracking-wider mb-3">
              Official Channels
            </h4>
            <div className="flex flex-col space-y-2 text-sm">
              <a
                href={SITE_CONFIG.contact.whatsapp}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center text-purple-100 hover:text-[#d4aa04] transition"
              >
                💬 WhatsApp Direct
              </a>
              <a
                href={SITE_CONFIG.contact.telegram}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center text-purple-100 hover:text-[#d4aa04] transition"
              >
                📢 Telegram Channel
              </a>
              <a
                href={SITE_CONFIG.contact.instagram}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center text-purple-100 hover:text-[#d4aa04] transition"
              >
                📸 Instagram Page
              </a>
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-6 text-center text-xs text-purple-300">
          <p>© {new Date().getFullYear()} {SITE_CONFIG.name}. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}