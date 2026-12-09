'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const PORTAL_NAV_ITEMS = [
  { href: '/portal', label: 'Overview', exact: true },
  { href: '/portal/profile', label: 'My Profile' },
  { href: '/portal/documents', label: 'Documents & Results' },
];

export default function PortalNav({
  userEmail,
  isStaff = false,
}: {
  userEmail?: string | null;
  isStaff?: boolean;
}) {
  const pathname = usePathname();

  const isActive = (href: string, exact?: boolean) => {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="bg-white border-b border-gray-200/80 sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between py-3 gap-3">
          {/* Left: Portal Title + Links */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 no-scrollbar">
            <span className="shrink-0 px-2.5 py-1 rounded-lg bg-[#661275] text-[#d4aa04] text-[11px] font-bold uppercase tracking-wider mr-1">
              Portal
            </span>

            <nav aria-label="Portal Navigation" className="flex items-center gap-1.5 shrink-0">
              {PORTAL_NAV_ITEMS.map((item) => {
                const active = isActive(item.href, item.exact);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                      active
                        ? 'bg-[#661275] text-white shadow-sm'
                        : 'text-gray-600 hover:bg-purple-50 hover:text-[#661275]'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}

              {isStaff && (
                <Link
                  href="/admin/tutors"
                  className="px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap bg-amber-50 text-[#661275] border border-[#d4aa04]/50 hover:bg-amber-100 transition"
                >
                  Staff Desks →
                </Link>
              )}
            </nav>
          </div>

          {/* Right: Signed-in Member Badge */}
          {userEmail && (
            <div className="hidden lg:flex items-center gap-2 text-xs text-gray-500 shrink-0">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="truncate max-w-[220px] font-medium">{userEmail}</span>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}