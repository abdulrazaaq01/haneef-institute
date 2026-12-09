'use client';

import { useMemo, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';

export interface MemberOption {
  id: string;
  full_name: string | null;
  email: string | null;
}

export interface StudentDocumentRecord {
  id: string;
  student_id: string;
  doc_type: 'RECEIPT' | 'CERTIFICATE' | string;
  title: string;
  course_title?: string | null;
  reference_no?: string | null;
  file_path: string;
  file_name: string;
  created_at: string;
}

export default function SecretaryDocumentsPanel({
  members,
  documents,
  secretaryId,
}: {
  members: MemberOption[];
  documents: StudentDocumentRecord[];
  secretaryId: string;
}) {
  const supabase = createClient();
  const router = useRouter();

  const [studentId, setStudentId] = useState(members[0]?.id || '');
  const [docType, setDocType] = useState<'RECEIPT' | 'CERTIFICATE'>('RECEIPT');
  const [title, setTitle] = useState('');
  const [courseTitle, setCourseTitle] = useState('');
  const [referenceNo, setReferenceNo] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [banner, setBanner] = useState<{ ok: boolean; text: string } | null>(null);

  const memberMap = useMemo(() => {
    const map = new Map<string, MemberOption>();
    members.forEach((m) => map.set(m.id, m));
    return map;
  }, [members]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId || !title.trim() || !file) {
      setBanner({ ok: false, text: 'Please select a student, enter a title, and attach a file.' });
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setBanner({ ok: false, text: 'File size must be under 10 MB.' });
      return;
    }

    setUploading(true);
    setBanner(null);

    const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const filePath = `${studentId}/${docType.toLowerCase()}-${Date.now()}-${safeFileName}`;

    const { error: storageError } = await supabase.storage
      .from('student-documents')
      .upload(filePath, file, { upsert: false });

    if (storageError) {
      setUploading(false);
      setBanner({ ok: false, text: storageError.message });
      return;
    }

    const { error: dbError } = await supabase.from('student_documents').insert({
      student_id: studentId,
      doc_type: docType,
      title: title.trim(),
      course_title: courseTitle.trim() || null,
      reference_no: referenceNo.trim() || null,
      file_path: filePath,
      file_name: file.name,
      uploaded_by: secretaryId,
    });

    setUploading(false);
    if (dbError) {
      setBanner({ ok: false, text: dbError.message });
    } else {
      setTitle('');
      setCourseTitle('');
      setReferenceNo('');
      setFile(null);
      setBanner({ ok: true, text: `${docType === 'RECEIPT' ? 'Payment Receipt' : 'Certificate'} issued to student!` });
      router.refresh();
    }
  };

  const handleDownload = async (doc: StudentDocumentRecord) => {
    const { data, error } = await supabase.storage
      .from('student-documents')
      .createSignedUrl(doc.file_path, 60);

    if (error || !data?.signedUrl) {
      setBanner({ ok: false, text: error?.message || 'Unable to generate download link.' });
      return;
    }
    window.open(data.signedUrl, '_blank', 'noopener,noreferrer');
  };

  const handleDelete = async (doc: StudentDocumentRecord) => {
    await supabase.storage.from('student-documents').remove([doc.file_path]);
    const { error } = await supabase.from('student_documents').delete().eq('id', doc.id);

    if (error) {
      setBanner({ ok: false, text: error.message });
    } else {
      setBanner({ ok: true, text: 'Document removed.' });
      router.refresh();
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-gray-100 pb-4">
        <div>
          <span className="text-[11px] font-bold uppercase text-[#d4aa04] block">
            Registry &amp; Credentials
          </span>
          <h2 className="text-lg font-bold text-[#661275]">
            Issue Student Receipts &amp; Certificates
          </h2>
          <p className="text-xs text-gray-400">
            Upload verified payment receipts or course completion certificates directly to a student&apos;s portal.
          </p>
        </div>
        <span className="text-xs font-bold text-[#661275] bg-purple-50 px-3 py-1.5 rounded-xl">
          {documents.length} Issued
        </span>
      </div>

      {banner && (
        <div
          className={`p-3.5 rounded-2xl text-xs font-semibold border ${
            banner.ok
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-rose-50 text-rose-800 border-rose-200'
          }`}
        >
          {banner.text}
        </div>
      )}

      <form onSubmit={handleUpload} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-[11px] font-bold uppercase text-gray-500 mb-1">
            Recipient Student
          </label>
          <select
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs bg-white"
            required
          >
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.full_name || 'Unnamed Member'} ({m.email || m.id.slice(0, 8)})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase text-gray-500 mb-1">
            Document Type
          </label>
          <select
            value={docType}
            onChange={(e) => setDocType(e.target.value as 'RECEIPT' | 'CERTIFICATE')}
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs bg-white"
          >
            <option value="RECEIPT">Payment Receipt</option>
            <option value="CERTIFICATE">Completion Certificate</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase text-gray-500 mb-1">
            Document Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={
              docType === 'RECEIPT'
                ? 'e.g., First Term Tuition Receipt'
                : 'e.g., Certificate of Completion — Tajweed Foundations'
            }
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-bold uppercase text-gray-500 mb-1">
              Course (Optional)
            </label>
            <input
              type="text"
              value={courseTitle}
              onChange={(e) => setCourseTitle(e.target.value)}
              placeholder="e.g., Quran Foundations"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase text-gray-500 mb-1">
              Ref / Cert # (Optional)
            </label>
            <input
              type="text"
              value={referenceNo}
              onChange={(e) => setReferenceNo(e.target.value)}
              placeholder="e.g., HI-2026-014"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs"
            />
          </div>
        </div>

        <div className="md:col-span-2">
          <label className="block text-[11px] font-bold uppercase text-gray-500 mb-1">
            Attach File (PDF, PNG, or JPG — Max 10 MB)
          </label>
          <input
            type="file"
            accept=".pdf,image/png,image/jpeg,image/webp"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-xs bg-slate-50"
            required
          />
        </div>

        <div className="md:col-span-2">
          <button
            type="submit"
            disabled={uploading || !studentId}
            className="bg-[#661275] hover:bg-[#520e5e] text-white font-bold text-xs py-3 px-6 rounded-xl transition disabled:opacity-50"
          >
            {uploading
              ? 'Uploading Document...'
              : `Upload & Issue ${docType === 'RECEIPT' ? 'Receipt' : 'Certificate'}`}
          </button>
        </div>
      </form>

      {/* Recently Issued Documents */}
      <div className="pt-4 border-t border-gray-100 space-y-2.5">
        <div className="text-[11px] font-bold uppercase text-gray-400">
          Issued Documents Log ({documents.length})
        </div>

        {documents.length === 0 ? (
          <p className="text-xs text-gray-400 py-3">No receipts or certificates issued yet.</p>
        ) : (
          <div className="space-y-2">
            {documents.map((doc) => {
              const student = memberMap.get(doc.student_id);
              return (
                <div
                  key={doc.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3.5 rounded-2xl bg-slate-50 border border-gray-100 text-xs"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-md font-bold text-[10px] uppercase ${
                          doc.doc_type === 'CERTIFICATE'
                            ? 'bg-amber-100 text-amber-900'
                            : 'bg-purple-100 text-[#661275]'
                        }`}
                      >
                        {doc.doc_type}
                      </span>
                      <span className="font-bold text-gray-800">{doc.title}</span>
                    </div>
                    <div className="text-[11px] text-gray-500">
                      Student: <strong>{student?.full_name || student?.email || doc.student_id}</strong>
                      {doc.reference_no ? ` • Ref: ${doc.reference_no}` : ''}
                      {` • ${new Date(doc.created_at).toLocaleDateString()}`}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleDownload(doc)}
                      className="text-[#661275] font-bold hover:underline"
                    >
                      Preview / Download
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(doc)}
                      className="text-rose-600 font-bold hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}