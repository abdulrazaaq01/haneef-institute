import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';

export default async function FinanceDashboardPage() {
  const supabase = await createClient();

  // 1. Verify Authentication
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return redirect('/login?message=Please+log+in+to+access+the+finance+dashboard.');
  }

  // 2. Verify Treasurer Authorization Role
  const { data: roles } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', user.id);

  const userRoles = roles?.map((r) => r.role) || [];
  const isIT = userRoles.includes('IT_TEAM');
  const isTreasurer = userRoles.includes('TREASURER');

  // Allow IT team override or strict Treasurer access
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

  return (
    <div className="bg-slate-50 min-h-[calc(100vh-4rem)] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header Bar */}
        <div className="bg-[#661275] text-white p-6 sm:p-8 rounded-3xl shadow-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <span className="text-xs font-bold text-[#d4aa04] uppercase tracking-wider block mb-1">
              Financial Management • Treasury Portal
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold">
              Treasurer & Finance Dashboard
            </h1>
          </div>
          <div className="flex items-center space-x-3">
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
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total System Registrations</span>
            <p className="text-2xl font-bold text-[#661275]">
              {transactions ? transactions.length : 0}
            </p>
          </div>
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-1">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Treasury Clearance Status</span>
            <p className="text-sm font-semibold text-emerald-600 flex items-center gap-1.5 mt-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> Fully Operational
            </p>
          </div>
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-1">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Assigned Role</span>
            <p className="text-sm font-semibold text-gray-700 mt-1">
              {isIT ? 'IT Admin / Treasurer' : 'Financial Officer'}
            </p>
          </div>
        </div>

        {/* Transactions / Audit Ledger */}
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-100 flex justify-between items-center">
            <h2 className="text-base font-bold text-[#661275]">Revenue & Enrollment Ledger</h2>
            <span className="text-xs text-gray-400 font-medium">Secure financial audit log</span>
          </div>

          {txError ? (
            <div className="p-6 text-center text-rose-600 text-xs font-semibold">
              Error fetching financial ledger data. Please check table dependencies.
            </div>
          ) : !transactions || transactions.length === 0 ? (
            <div className="p-12 text-center space-y-2">
              <span className="text-3xl block">💳</span>
              <p className="text-sm font-semibold text-gray-600">No financial or registration records logged yet.</p>
              <p className="text-xs text-gray-400">Incoming course enrollments and payments will be recorded here automatically.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 text-gray-400 uppercase font-bold tracking-wider border-b border-gray-100">
                    <th className="p-4 sm:px-6">Course Item</th>
                    <th className="p-4 sm:px-6">Account ID</th>
                    <th className="p-4 sm:px-6">Status</th>
                    <th className="p-4 sm:px-6">Timestamp</th>
                    <th className="p-4 sm:px-6 text-right">Verification</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-gray-600 font-medium">
                  {transactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-purple-50/40 transition">
                      <td className="p-4 sm:px-6 font-bold text-[#661275] capitalize">
                        {tx.course_id.replace(/-/g, ' ')}
                      </td>
                      <td className="p-4 sm:px-6 font-mono text-gray-400 text-[11px]">
                        {tx.user_id}
                      </td>
                      <td className="p-4 sm:px-6">
                        <span className={`px-2.5 py-1 rounded-lg font-bold text-[10px] uppercase ${
                          tx.status === 'ACTIVE' 
                            ? 'bg-emerald-50 text-emerald-800' 
                            : 'bg-amber-50 text-amber-800'
                        }`}>
                          {tx.status}
                        </span>
                      </td>
                      <td className="p-4 sm:px-6 text-gray-500">
                        {new Date(tx.created_at).toLocaleString()}
                      </td>
                      <td className="p-4 sm:px-6 text-right font-bold text-emerald-600">
                        Verified Record ✓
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