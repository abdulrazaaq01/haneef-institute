import Link from 'next/link';
import { SITE_CONFIG } from '@/lib/constants';

export default function DashboardPage() {
  return (
    <div className="bg-slate-50 min-h-[calc(100vh-4rem)] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Welcome Header */}
        <div className="bg-[#661275] text-white p-8 rounded-2xl shadow-lg flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <span className="inline-block px-3 py-1 bg-[#d4aa04] text-[#661275] text-xs font-bold rounded-full uppercase tracking-wider mb-2">
              Student Portal
            </span>
            <h1 className="text-3xl font-bold">Welcome Back!</h1>
            <p className="text-purple-200 text-sm mt-1">
              Access your enrolled modules, announcements, and institute portal resources.
            </p>
          </div>
          <Link
            href="/courses"
            className="bg-[#d4aa04] hover:bg-[#b89403] text-[#661275] font-bold text-sm px-5 py-2.5 rounded-xl shadow transition-all duration-200 active:scale-95"
          >
            Explore Courses
          </Link>
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Card 1: My Courses */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition">
            <div className="w-10 h-10 bg-[#661275]/10 text-[#661275] rounded-xl flex items-center justify-center font-bold text-lg mb-4">
              📖
            </div>
            <h2 className="text-lg font-bold text-[#661275]">Active Enrolments</h2>
            <p className="text-gray-500 text-xs mt-1">
              You currently have no active course registrations for this term.
            </p>
            <div className="mt-4 pt-4 border-t border-gray-100">
              <Link href="/courses" className="text-xs font-bold text-[#661275] hover:underline">
                Browse catalog →
              </Link>
            </div>
          </div>

          {/* Card 2: Announcements */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition">
            <div className="w-10 h-10 bg-[#d4aa04]/20 text-[#661275] rounded-xl flex items-center justify-center font-bold text-lg mb-4">
              📢
            </div>
            <h2 className="text-lg font-bold text-[#661275]">Official Telegram</h2>
            <p className="text-gray-500 text-xs mt-1">
              Join our Telegram channel for live schedule updates and announcements.
            </p>
            <div className="mt-4 pt-4 border-t border-gray-100">
              <a
                href={SITE_CONFIG.contact.telegram}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-bold text-[#661275] hover:underline"
              >
                Join Channel →
              </a>
            </div>
          </div>

          {/* Card 3: Support */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition">
            <div className="w-10 h-10 bg-[#661275]/10 text-[#661275] rounded-xl flex items-center justify-center font-bold text-lg mb-4">
              💬
            </div>
            <h2 className="text-lg font-bold text-[#661275]">Direct Helpdesk</h2>
            <p className="text-gray-500 text-xs mt-1">
              Need assistance with your portal account or registration?
            </p>
            <div className="mt-4 pt-4 border-t border-gray-100">
              <a
                href={SITE_CONFIG.contact.whatsapp}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-bold text-[#661275] hover:underline"
              >
                Chat on WhatsApp →
              </a>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}