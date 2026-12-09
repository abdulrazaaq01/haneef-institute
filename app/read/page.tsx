'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function ReadPage() {
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    async function fetchApprovedContent() {
      const { data, error } = await supabase
        .from('media_submissions')
        .select('*, profiles(full_name)')
        .eq('status', 'approved')
        .order('created_at', { ascending: false });

      if (data) setSubmissions(data);
      setLoading(false);
    }

    fetchApprovedContent();
  }, [supabase]);

  return (
    <div className="bg-slate-50 min-h-[calc(100vh-4rem)] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-[#661275]">Books & Articles </h1>
          <p className="text-sm text-gray-500">Explore articles, stories, and media curated by our team.</p>
        </div>

        {loading ? (
          <p className="text-center text-sm text-gray-400">Loading publications...</p>
        ) : submissions.length === 0 ? (
          <div className="bg-white p-8 rounded-2xl border text-center text-gray-400 text-sm">
            No published content available yet. Check back soon!
          </div>
        ) : (
          <div className="space-y-6">
            {submissions.map((item) => (
              <article key={item.id} className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-4">
                <div className="flex justify-between items-center text-xs text-gray-400">
                  <span>By {item.profiles?.full_name || 'Media Team'}</span>
                  <span>{new Date(item.created_at).toLocaleDateString()}</span>
                </div>

                <h2 className="text-2xl font-bold text-gray-800">{item.title}</h2>

                {item.file_url && item.file_type === 'image' && (
                  <div className="rounded-2xl overflow-hidden border max-h-96 bg-slate-100 flex justify-center">
                    <img src={item.file_url} alt={item.title} className="object-cover w-full h-auto max-h-96" />
                  </div>
                )}

                <div className="text-sm text-gray-600 whitespace-pre-wrap leading-relaxed">
                  {item.caption}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}