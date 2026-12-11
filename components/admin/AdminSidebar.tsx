'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface AdminSidebarProps {
  userRoles: string[];
  userName?: string | null;
}

export default function AdminSidebar({ userRoles, userName }: AdminSidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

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

  const SidebarContent = ({ isMobile = false }: { isMobile?: boolean }) => (
    <div className="flex flex-col justify-between h-full">
      <div className="space-y-4">
        {/* Header & Collapse Toggle */}
        <div className="flex items-center justify-between px-2 py-2 border-b border-purple-800">
          {(!collapsed || isMobile) && (
            <div className="min-w-0">
              <span className="text-[10px] font-bold text-[#d4aa04] uppercase tracking-wider block">
                Administrative Portal
              </span>
              <h2 className="text-base font-bold text-white truncate">Staff Desks</h2>
            </div>
          )}

          {isMobile ? (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="p-1.5 rounded-lg bg-purple-800/70 text-white hover:bg-purple-700"
              aria-label="Close staff menu"
            >
              ✕
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCollapsed(!collapsed)}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="p-1.5 rounded-lg bg-purple-800/70 text-purple-100 hover:bg-purple-700 hover:text-white transition mx-auto"
            >
              {collapsed ? '»' : '«'}
            </button>
          )}
        </div>

        {/* Dynamic Navigation Links */}
        <nav className="space-y-1">
          {visibleItems.length > 0 ? (
            visibleItems.map((item) => {
              const isActive = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  title={collapsed && !isMobile ? item.label : undefined}
                  className={`flex items-center ${
                    collapsed && !isMobile ? 'justify-center px-2' : 'space-x-3 px-3.5'
                  } py-2.5 rounded-xl text-sm font-semibold transition ${
                    isActive
                      ? 'bg-[#d4aa04] text-[#661275] shadow-md'
                      : 'text-purple-100 hover:bg-purple-800/60 hover:text-white'
                  }`}
                >
                  <span className="text-base shrink-0">{item.icon}</span>
                  {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
                </Link>
              );
            })
          ) : (
            (!collapsed || isMobile) && (
              <p className="px-3 text-xs text-purple-300 italic">
                No staff desk access assigned.
              </p>
            )
          )}
        </nav>
      </div>

      {/* Footer / User Profile Tag + Portal Switcher */}
      <div className="space-y-2 pt-4 border-t border-purple-800/60">
        {userName && (!collapsed || isMobile) && (
          <div className="px-3 py-2.5 bg-purple-900/40 rounded-xl border border-purple-800/50 text-xs">
            <span className="text-purple-300 block text-[10px] uppercase font-bold">
              Logged in as
            </span>
            <span className="font-semibold text-white truncate block">{userName}</span>
          </div>
        )}
        <Link
          href="/portal"
          onClick={() => setMobileOpen(false)}
          title="Student Portal"
          className={`flex items-center ${
            collapsed && !isMobile ? 'justify-center px-2' : 'justify-between px-3.5'
          } py-2.5 rounded-xl text-xs font-bold text-purple-100 hover:bg-white/10 transition`}
        >
          {collapsed && !isMobile ? (
            <span>🎓</span>
          ) : (
            <>
              <span>Student Portal</span>
              <span>→</span>
            </>
          )}
        </Link>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Top Bar Toggle */}
      <div className="md:hidden bg-[#550e62] text-white px-4 py-2.5 flex items-center justify-between border-b border-purple-800">
        <span className="text-xs font-bold uppercase tracking-wider text-[#d4aa04]">
          Admin Staff Desks
        </span>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="px-3 py-1.5 rounded-lg bg-[#d4aa04] text-[#661275] text-xs font-bold shadow"
        >
          ☰ Switch Desk
        </button>
      </div>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] bg-[#661275] text-white h-full p-4 shadow-2xl overflow-y-auto z-10">
            <SidebarContent isMobile />
          </aside>
        </div>
      )}

      {/* Desktop Sticky Viewport-Locked Sidebar */}
      <aside
        className={`hidden md:flex flex-col shrink-0 bg-[#661275] text-white sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto p-3.5 shadow-xl transition-all duration-200 ${
          collapsed ? 'w-20' : 'w-64'
        }`}
      >
        <SidebarContent />
      </aside>
    </>
  );
}