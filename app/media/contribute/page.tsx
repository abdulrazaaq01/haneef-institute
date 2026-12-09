'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';

export default function MediaContributePage() {
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [authorized, setAuthorized] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [message, setMessage] = useState<{ success: boolean; text: string } | null>(null);

  const supabase = createClient();
  const router = useRouter();

  // 1. Gate the access: Check if user is logged in AND has MEDIA or SUPER_ADMIN role
  useEffect(() => {
    async function verifyMediaAccess() {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        router.push('/login');
        return;
      }

      const { data: roles } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id);

      const hasMediaAccess = roles?.some(
        r => r.role === 'MEDIA' || r.role === 'SUPER_ADMIN' || r.role === 'IT_TEAM'
      );

      if (!hasMediaAccess) {
        router.push('/'); // Redirect unauthorized users back home
      } else {
        setAuthorized(true);
      }
      setCheckingAuth(false);
    }

    verifyMediaAccess();
  }, [router, supabase]);

  if (checkingAuth) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-slate-50">
        <p className="text-sm text-gray-400 font-medium">Verifying clearance credentials...</p>
      </div>
    );
  }

  if (!authorized) return null;

  // 2. Original upload submission handler goes here...
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    // ... file and database upload logic ...
  };

  return (
    <div className="bg-slate-50 min-h-[calc(100vh-4rem)] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="bg-[#661275] text-white p-8 rounded-3xl shadow-xl">
          <span className="inline-block px-3 py-1 bg-[#d4aa04] text-[#661275] text-xs font-bold rounded-full uppercase tracking-wider mb-2">
            Media Team Portal
          </span>
          <h1 className="text-3xl font-bold">Contribute Content</h1>
          <p className="text-purple-200 text-sm mt-1">
            Upload images or readable text files, format your captions, and submit for publication.
          </p>
        </div>

        {/* Form elements... */}
      </div>
    </div>
  );
}