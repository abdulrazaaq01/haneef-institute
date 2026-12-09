'use client';

import { useState } from 'react';

export default function CollapsibleSection({
  title,
  subtitle,
  badge,
  defaultOpen = false,
  children,
}: {
  title: string;
  subtitle?: string;
  badge?: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left hover:bg-purple-50/40 transition"
      >
        <div className="space-y-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-bold text-[#661275]">{title}</h2>
            {badge && (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#d4aa04]/20 text-[#661275]">
                {badge}
              </span>
            )}
          </div>
          {subtitle && <p className="text-xs text-gray-500">{subtitle}</p>}
        </div>

        <span
          className={`w-8 h-8 rounded-xl bg-purple-50 text-[#661275] font-bold text-sm flex items-center justify-center shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180 bg-[#661275] text-white' : ''
          }`}
        >
          ▾
        </span>
      </button>

      {open && <div className="px-6 pb-6 pt-2 border-t border-gray-100">{children}</div>}
    </section>
  );
}