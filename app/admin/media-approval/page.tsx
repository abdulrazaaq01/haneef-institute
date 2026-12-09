'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function MediaApprovalsPage() {
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  const fetchSubmissions = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('media_submissions')
      .select('*, profiles(full_name, email)')
      .eq('status', 'pending');
    if (data) setSubmissions(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const handleApprove = async (id: string) => {
    const { error } = await supabase
      .from('media_submissions')
      .update({ status: 'approved' })
      .eq('id', id);

    if (!error) {
      setSubmissions(submissions.filter(s => s.id !== id));
    }
  };

  const handleReject = async (id: string) => {
    const { error } = await supabase
      .from('media_submissions')
      .update({ status: 'rejected' })
      .eq('id', id);

    if (!error) {
      setSubmissions(submissions.filter(s => s.id !== id));
    }
  };

  return (
    <div className="bg-slate-50 min-h-[calc(100vh-4rem)] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <h1 className="text-2xl font-bold text-[#661275]">Pending Media Approvals</h1>

        {loading ? (
          <p className="text-sm text-gray-500">Loading pending reviews...</p>
        ) : submissions.length === 0 ? (
          <p className="text-sm text-gray-500 bg-white p-6 rounded-2xl border">No pending media submissions right now.</p>
        ) : (
          <div className="space-y-4">
            {submissions.map((item) => (
              <div key={item.id} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row justify-between gap-6">
                <div className="space-y-2 flex-1">
                  <span className="text-xs font-bold text-purple-600 bg-purple-50 px-2.5 py-1 rounded-lg">
                    By: {item.profiles?.full_name || item.profiles?.email || 'Contributor'}
                  </span>
                  <h2 className="text-lg font-bold text-gray-800">{item.title}</h2>
                  <p className="text-sm text-gray-600 whitespace-pre-wrap">{item.caption}</p>
                  {item.file_url && (
                    <div className="pt-2">
                      {item.file_type === 'image' ? (
                        <img src={item.file_url} alt="Upload preview" className="w-32 h-32 object-cover rounded-xl border" />
                      ) : (
                        <a href={item.file_url} target="_blank" className="text-xs text-blue-600 underline">View attached text file</a>
                      )}
                    </div>
                  )}
                </div>
                <div className="flex md:flex-col justify-end gap-2">
                  <button
                    onClick={() => handleApprove(item.id)}
                    className="px-4 py-2 bg-emerald-600 text-white text-xs font-bold rounded-xl hover:bg-emerald-700 transition"
                  >
                    Approve & Publish
                  </button>
                  <button
                    onClick={() => handleReject(item.id)}
                    className="px-4 py-2 bg-red-50 text-red-600 text-xs font-bold rounded-xl hover:bg-red-100 transition"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}