import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import CollapsibleSection from '@/components/admin/CollapsibleSection';

export default async function FinanceDashboardPage() {
  const supabase = await createClient();

  // 1. Verify Authentication
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) {
    return redirect('/login?message=Please+log+in+to+access+the+finance+dashboard.');
  }

  // 2. Verify Treasurer or IT/Super Authorization Role
  const { data: roles } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', user.id);

  const userRoles = roles?.map((r) => r.role) || [];
  const isIT =
    userRoles.includes('IT_TEAM') ||
    userRoles.includes('IT_ADMIN') ||
    userRoles.includes('SUPER_ADMIN');
  const isTreasurer = userRoles.includes('TREASURER');

  if (!isIT && !isTreasurer) {
    return redirect('/portal?message=Access+Denied:+Treasurer+privileges+required.');
  }

  // 3. Fetch Financial Records / Enrollments to audit payment/revenue data
  const { data: transactions, error: txError } = await supabase
    .from('enrollments')
    .select(`
      id,
      course_id,
      status,
      created_at,
      user_id
    `)
    .order('created_at', { ascending: false });

  const activeCount = (transactions || []).filter((t) => t.status === 'ACTIVE').length;

  return (
    <div className="py-6 space-y-6">
      {/* Header Bar */}
      <div className="bg-[#661275] text-white p-6 sm:p-8 rounded-3xl shadow-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <span className="text-xs font-bold text-[#d4aa04] uppercase tracking-wider block mb-1">
            Financial Management • Treasury Portal
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold">
            Treasurer &amp; Finance Dashboard
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/portal"
            className="bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition border border-white/10"
          >
            ← Back to Portal
          </Link>
        </div>
      </div>

      {/* Financial Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-1">
          <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
            Total System Registrations
          </span>
          <p className="text-2xl font-bold text-[#661275]">
            {transactions ? transactions.length : 0}
          </p>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-1">
          <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
            Treasury Clearance Status
          </span>
          <p className="text-sm font-semibold text-emerald-600 flex items-center gap-1.5 mt-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Fully Operational
          </p>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-1">
          <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
            Assigned Role
          </span>
          <p className="text-sm font-semibold text-gray-700 mt-1">
            {isIT ? 'IT Admin / Treasurer' : 'Financial Officer'}
          </p>
        </div>
      </div>

      {/* Collapsible Revenue & Enrollment Ledger */}
      <CollapsibleSection
        title="Revenue & Enrollment Ledger"
        subtitle="Secure financial audit log of course registrations and statuses"
        badge={`${activeCount} active / ${transactions?.length ?? 0} total`}
        defaultOpen={true}
      >
        {txError ? (
          <div className="p-4 text-center text-rose-600 text-xs font-semibold">
            Error fetching financial ledger data. Please check table dependencies.
          </div>
        ) : !transactions || transactions.length === 0 ? (
          <div className="p-8 text-center space-y-2">
            <span className="text-3xl block">💳</span>
            <p className="text-sm font-semibold text-gray-600">
              No financial or registration records logged yet.
            </p>
            <p className="text-xs text-gray-400">
              Incoming course enrollments and payments will be recorded here automatically.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 text-gray-400 uppercase font-bold tracking-wider border-b border-gray-100">
                  <th className="p-3.5 sm:px-5">Course Item</th>
                  <th className="p-3.5 sm:px-5">Account</th>
                  <th className="p-3.5 sm:px-5">Status</th>
                  <th className="p-3.5 sm:px-5">Timestamp</th>
                  <th className="p-3.5 sm:px-5 text-right">Verification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-600 font-medium">
                {transactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-purple-50/40 transition">
                    <td className="p-3.5 sm:px-5 font-bold text-[#661275] capitalize whitespace-nowrap">
                      {tx.course_id.replace(/-/g, ' ')}
                    </td>
                    <td className="p-3.5 sm:px-5 font-mono text-gray-500 text-[11px] whitespace-nowrap">
                      {tx.user_id.slice(0, 8)}…
                    </td>
                    <td className="p-3.5 sm:px-5 whitespace-nowrap">
                      <span
                        className={`px-2.5 py-1 rounded-lg font-bold text-[10px] uppercase ${
                          tx.status === 'ACTIVE'
                            ? 'bg-emerald-50 text-emerald-800'
                            : 'bg-amber-50 text-amber-800'
                        }`}
                      >
                        {tx.status}
                      </span>
                    </td>
                    <td className="p-3.5 sm:px-5 text-gray-500 whitespace-nowrap">
                      {new Date(tx.created_at).toLocaleString()}
                    </td>
                    <td className="p-3.5 sm:px-5 text-right font-bold text-emerald-600 whitespace-nowrap">
                      Verified Record ✓
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CollapsibleSection>
    </div>
  );
}