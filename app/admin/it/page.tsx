import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import ITRoleManager from '@/components/ITRoleManager';

export default async function ITRolesManagementPage() {
  const supabase = await createClient();

  // 1. Verify Authentication
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return redirect('/login?message=Please+log+in+to+access+IT+administration.');
  }

  // 2. Verify IT Team Authorization
  const { data: roles } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', user.id);

  const userRoles = roles?.map((r) => r.role) || [];
  if (!userRoles.includes('IT_TEAM')) {
    return redirect('/courses?message=Access+Denied:+IT+Team+privileges+required.');
  }

  // 3. Fetch All User Roles & Profiles
  const { data: allUserRoles, error: rolesError } = await supabase
    .from('user_roles')
    .select('id, user_id, role, created_at')
    .order('created_at', { ascending: false });

  const { data: profiles } = await supabase
    .from('profiles')
    .select('id, email, full_name')
    .order('email', { ascending: true });

  const profileMap = new Map<string, string>();
  (profiles || []).forEach((p: any) => {
    profileMap.set(p.id, p.email || p.full_name || p.id);
  });

  return (
    <div className="bg-slate-50 min-h-[calc(100vh-4rem)] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header Bar */}
        <div className="bg-[#661275] text-white p-6 sm:p-8 rounded-3xl shadow-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <span className="text-xs font-bold text-[#d4aa04] uppercase tracking-wider block mb-1">
              IT Administration • Access Control
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold">
              User Roles Management
            </h1>
          </div>
          <div className="flex items-center space-x-3">
            <Link
              href="/admin/tutors"
              className="bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition border border-white/10"
            >
              Tutor Portal →
            </Link>
            <Link
              href="/courses"
              className="bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition border border-white/10"
            >
              ← Courses
            </Link>
          </div>
        </div>

        {/* Roles Distribution Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-1">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total Assigned Roles</span>
            <p className="text-2xl font-bold text-[#661275]">
              {allUserRoles ? allUserRoles.length : 0}
            </p>
          </div>
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-1">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Security State</span>
            <p className="text-sm font-semibold text-emerald-600 flex items-center gap-1.5 mt-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> RBAC Active
            </p>
          </div>
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-1">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Access Level</span>
            <p className="text-sm font-semibold text-gray-700 mt-1">
              Super Admin (IT Team)
            </p>
          </div>
        </div>

        {/* No-Code Role Assignment Form */}
        <ITRoleManager profiles={profiles || []} />

        {/* Roles Table */}
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-100 flex justify-between items-center">
            <h2 className="text-base font-bold text-[#661275]">System Permission Assignments</h2>
            <span className="text-xs text-gray-400 font-medium">Direct database records</span>
          </div>

          {rolesError ? (
            <div className="p-6 text-center text-rose-600 text-xs font-semibold">
              Error loading user roles. Please verify table permissions.
            </div>
          ) : !allUserRoles || allUserRoles.length === 0 ? (
            <div className="p-12 text-center space-y-2">
              <span className="text-3xl block">🛡️</span>
              <p className="text-sm font-semibold text-gray-600">No custom roles assigned yet.</p>
              <p className="text-xs text-gray-400">Assigned administrative and staff permissions will display here.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 text-gray-400 uppercase font-bold tracking-wider border-b border-gray-100">
                    <th className="p-4 sm:px-6">User / UUID</th>
                    <th className="p-4 sm:px-6">Assigned Role</th>
                    <th className="p-4 sm:px-6">Assigned Date</th>
                    <th className="p-4 sm:px-6 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-gray-600 font-medium">
                  {allUserRoles.map((item) => (
                    <tr key={item.id} className="hover:bg-purple-50/40 transition">
                      <td className="p-4 sm:px-6">
                        <div className="font-semibold text-gray-800">
                          {profileMap.get(item.user_id) || 'Registered User'}
                        </div>
                        <div className="font-mono text-gray-400 text-[11px]">
                          {item.user_id}
                        </div>
                      </td>
                      <td className="p-4 sm:px-6">
                        <span className="px-2.5 py-1 bg-purple-50 text-[#661275] rounded-lg font-bold text-[10px] uppercase border border-purple-100">
                          {item.role}
                        </span>
                      </td>
                      <td className="p-4 sm:px-6 text-gray-500">
                        {new Date(item.created_at).toLocaleDateString()}
                      </td>
                      <td className="p-4 sm:px-6 text-right font-bold text-emerald-600">
                        Active Privileges ✓
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}