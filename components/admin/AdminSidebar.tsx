'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface AdminSidebarProps {
  userRoles: string[];
  userName?: string | null;
}

export default function AdminSidebar({ userRoles, userName }: AdminSidebarProps) {
  const pathname = usePathname();
  const isSuperAdmin =
    userRoles.includes('SUPER_ADMIN') ||
    userRoles.includes('IT_ADMIN') ||
    userRoles.includes('IT_TEAM');

  const isExamsOfficer =
    userRoles.includes('EXAMS_OFFICER') || userRoles.includes('EXAM_OFFICER');

  const isMedia =
    userRoles.includes('MEDIA') || userRoles.includes('MEDIA_TEAM');

  const navItems = [
    {
      label: 'Secretary Desk',
      href: '/admin/secretary',
      icon: '📋',
      allowed: userRoles.includes('SECRETARY') || isSuperAdmin,
    },
    {
      label: 'Tutor Desk',
      href: '/admin/tutors',
      icon: '🎓',
      allowed: userRoles.includes('TUTOR') || isSuperAdmin,
    },
    {
      label: 'Exams Desk',
      href: '/admin/exams',
      icon: '📝',
      allowed: isExamsOfficer || isSuperAdmin,
    },
    {
      label: 'Finance Treasury',
      href: '/admin/finance',
      icon: '💳',
      allowed: userRoles.includes('TREASURER') || isSuperAdmin,
    },
    {
      label: 'Media Studio',
      href: '/admin/media',
      icon: '🎥',
      allowed: isMedia || isSuperAdmin,
    },
    {
      label: 'IT Desk',
      href: '/admin/it',
      icon: '⚙️',
      allowed: isSuperAdmin,
    },
  ];

  const visibleItems = navItems.filter((item) => item.allowed);

  return (
    <aside className="w-64 shrink-0 bg-[#661275] text-white min-h-screen flex flex-col justify-between p-4 shadow-xl">
      <div className="space-y-6">
        {/* Header */}
        <div className="px-3 py-2 border-b border-purple-800">
          <span className="text-[10px] font-bold text-[#d4aa04] uppercase tracking-wider block">
            Administrative Portal
          </span>
          <h2 className="text-lg font-bold text-white">Staff Desks</h2>
        </div>

        {/* Dynamic Navigation Links */}
        <nav className="space-y-1.5">
          {visibleItems.length > 0 ? (
            visibleItems.map((item) => {
              const isActive = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                    isActive
                      ? 'bg-[#d4aa04] text-[#661275] shadow-md'
                      : 'text-purple-100 hover:bg-purple-800/60 hover:text-white'
                  }`}
                >
                  <span className="text-base">{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              );
            })
          ) : (
            <p className="px-3 text-xs text-purple-300 italic">
              No staff desk access assigned.
            </p>
          )}
        </nav>
      </div>

      {/* Footer / User Profile Tag + Portal Switcher */}
      <div className="space-y-2 pt-4">
        {userName && (
          <div className="px-3.5 py-3 bg-purple-900/40 rounded-xl border border-purple-800/50 text-xs">
            <span className="text-purple-300 block text-[10px] uppercase font-bold">
              Logged in as
            </span>
            <span className="font-semibold text-white truncate block">{userName}</span>
          </div>
        )}
        <Link
          href="/portal"
          className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold text-purple-100 hover:bg-white/10 transition"
        >
          <span>Student Portal</span>
          <span>→</span>
        </Link>
      </div>
    </aside>
  );
}