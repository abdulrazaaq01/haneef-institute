'use client';

import { useMemo, useState } from 'react';

interface MemberRow {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  created_at: string | null;
  roles: string[];
}

export default function SecretaryDirectoryClient({
  members,
}: {
  members: MemberRow[];
}) {
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<'ALL' | 'STUDENT' | 'STAFF'>('ALL');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();

    return members.filter((m) => {
      const isStaff = m.roles.some((r) => r !== 'STUDENT');
      if (filterType === 'STUDENT' && !m.roles.includes('STUDENT')) return false;
      if (filterType === 'STAFF' && !isStaff) return false;

      if (!q) return true;
      return (
        m.full_name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.phone.toLowerCase().includes(q) ||
        m.roles.some((r) => r.toLowerCase().includes(q))
      );
    });
  }, [members, search, filterType]);

  return (
    <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="p-6 border-b border-gray-100 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-[#661275]">
            Institute Member &amp; Student Directory
          </h2>
          <p className="text-xs text-gray-400">
            Search by name, email, phone, or role ({filtered.length} shown)
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, role..."
            className="px-3.5 py-2 rounded-xl border border-gray-200 text-xs text-gray-700 focus:outline-none focus:border-[#661275]"
          />

          <div className="flex rounded-xl border border-gray-200 overflow-hidden text-xs font-bold">
            {(['ALL', 'STUDENT', 'STAFF'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilterType(tab)}
                className={`px-3 py-2 transition ${
                  filterType === tab
                    ? 'bg-[#661275] text-white'
                    : 'bg-white text-gray-600 hover:bg-slate-50'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="p-12 text-center space-y-1.5">
          <span className="text-2xl block">📋</span>
          <p className="text-sm font-semibold text-gray-600">No matching records found</p>
          <p className="text-xs text-gray-400">Try clearing your search or switching the filter tab.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 text-gray-400 uppercase font-bold tracking-wider border-b border-gray-100">
                <th className="p-4 sm:px-6">Member</th>
                <th className="p-4 sm:px-6">Contact</th>
                <th className="p-4 sm:px-6">Roles</th>
                <th className="p-4 sm:px-6">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-gray-600 font-medium">
              {filtered.map((member) => (
                <tr key={member.id} className="hover:bg-purple-50/40 transition">
                  <td className="p-4 sm:px-6">
                    <div className="font-bold text-gray-800">{member.full_name}</div>
                    <div className="font-mono text-[11px] text-gray-400">{member.id}</div>
                  </td>
                  <td className="p-4 sm:px-6">
                    <div className="text-gray-700">{member.email}</div>
                    <div className="text-gray-400 text-[11px]">{member.phone}</div>
                  </td>
                  <td className="p-4 sm:px-6">
                    <div className="flex flex-wrap gap-1.5">
                      {member.roles.map((r) => (
                        <span
                          key={r}
                          className="px-2.5 py-0.5 bg-purple-50 text-[#661275] rounded-lg font-bold text-[10px] uppercase border border-purple-100"
                        >
                          {r}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="p-4 sm:px-6 text-gray-500">
                    {member.created_at
                      ? new Date(member.created_at).toLocaleDateString()
                      : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}