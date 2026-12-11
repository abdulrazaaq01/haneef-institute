'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import CollapsibleSection from '@/components/admin/CollapsibleSection';

export default function MediaApprovalsPage() {
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);
  const supabase = createClient();

  const fetchSubmissions = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from('media_submissions')
      .select('*, profiles(full_name, email)')
      .eq('status', 'pending');
    if (data) setSubmissions(data);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    fetchSubmissions();
  }, [fetchSubmissions]);

  const handleStatusUpdate = async (id: string, status: 'approved' | 'rejected') => {
    setActionId(id);
    const { error } = await supabase
      .from('media_submissions')
      .update({ status })
      .eq('id', id);

    if (!error) {
      setSubmissions((prev) => prev.filter((s) => s.id !== id));
    }
    setActionId(null);
  };

  return (
    <div className="py-6 space-y-6">
      <div className="bg-[#661275] text-white p-6 sm:p-8 rounded-3xl shadow-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <span className="text-xs font-bold text-[#d4aa04] uppercase tracking-wider block mb-1">
            Editorial Review • Contributor Queue
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold">Pending Media Approvals</h1>
          <p className="text-xs text-purple-200 mt-1">
            Review contributor media uploads and captions before publishing.
          </p>
        </div>
        <Link
          href="/admin/media"
          className="bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition border border-white/10"
        >
          ← Media Studio
        </Link>
      </div>

      <CollapsibleSection
        title="Pending Submissions Queue"
        subtitle="Approve or reject incoming contributor submissions"
        badge={submissions.length}
        defaultOpen={true}
      >
        {loading ? (
          <p className="text-sm text-gray-500 py-4">Loading pending reviews...</p>
        ) : submissions.length === 0 ? (
          <div className="text-center py-8 space-y-1">
            <p className="text-sm font-semibold text-gray-600">
              No pending media submissions right now.
            </p>
            <p className="text-xs text-gray-400">
              New contributor uploads awaiting review will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {submissions.map((item) => {
              const isBusy = actionId === item.id;
              return (
                <div
                  key={item.id}
                  className="bg-slate-50/70 p-4 sm:p-6 rounded-2xl border border-gray-200 flex flex-col md:flex-row justify-between gap-4 sm:gap-6 min-w-0"
                >
                  <div className="space-y-2 flex-1 min-w-0">
                    <span className="inline-block text-xs font-bold text-purple-700 bg-purple-100/80 px-2.5 py-1 rounded-lg max-w-full truncate">
                      By: {item.profiles?.full_name || item.profiles?.email || 'Contributor'}
                    </span>
                    <h2 className="text-base sm:text-lg font-bold text-gray-800 break-words">
                      {item.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-gray-600 whitespace-pre-wrap break-words">
                      {item.caption}
                    </p>
                    {item.file_url && (
                      <div className="pt-2">
                        {item.file_type === 'image' ? (
                          <img
                            src={item.file_url}
                            alt="Upload preview"
                            className="w-32 h-32 object-cover rounded-xl border bg-white"
                          />
                        ) : (
                          <a
                            href={item.file_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-block text-xs text-blue-600 underline break-all"
                          >
                            View attached file
                          </a>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-row md:flex-col justify-end gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleStatusUpdate(item.id, 'approved')}
                      className="flex-1 md:flex-none px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl transition"
                    >
                      Approve &amp; Publish
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleStatusUpdate(item.id, 'rejected')}
                      className="flex-1 md:flex-none px-4 py-2 bg-red-50 hover:bg-red-100 disabled:opacity-50 text-red-600 text-xs font-bold rounded-xl transition"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CollapsibleSection>
    </div>
  );
}