'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import type { StudentDocumentRecord } from '@/components/admin/SecretaryDocumentsPanel';
import type { CourseItem, LessonItem, ResultRow } from '@/components/portal/StudentResultsClient';

function escapePdfText(input: string) {
  return input
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function buildSimplePdfBlob(title: string, subtitle: string, lines: string[]): Blob {
  const safeLines = [title, subtitle, '----------------------------------------', ...lines];
  const contentOps: string[] = ['BT', '/F1 16 Tf', '50 750 Td', `(${escapePdfText(safeLines[0] || '')}) Tj`, '/F1 10 Tf', '0 -20 Td', `(${escapePdfText(safeLines[1] || '')}) Tj`, '0 -18 Td', `(${escapePdfText(safeLines[2] || '')}) Tj`];

  let yBudget = 692;
  for (let i = 3; i < safeLines.length; i++) {
    if (yBudget < 60) break;
    contentOps.push('0 -16 Td');
    contentOps.push(`(${escapePdfText(safeLines[i])}) Tj`);
    yBudget -= 16;
  }
  contentOps.push('ET');

  const streamData = contentOps.join('\n');
  const objects = [
    '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj',
    '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj',
    '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >> endobj',
    '4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj',
    `5 0 obj << /Length ${streamData.length} >>\nstream\n${streamData}\nendstream\nendobj`,
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += `${obj}\n`;
  }

  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

  return new Blob([pdf], { type: 'application/pdf' });
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.toLowerCase().endsWith('.pdf') ? filename : `${filename}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export default function StudentDocumentsClient({
  studentId,
  studentEmail,
  documents,
  courses = [],
  lessons = [],
  completedLessonIds = [],
  results = [],
}: {
  studentId: string;
  studentEmail?: string | null;
  documents: StudentDocumentRecord[];
  courses?: CourseItem[];
  lessons?: LessonItem[];
  completedLessonIds?: string[];
  results?: ResultRow[];
}) {
  const supabase = createClient();
  const router = useRouter();

  const [section, setSection] = useState<'ALL' | 'DOCUMENTS' | 'RESULTS'>('ALL');
  const [docFilter, setDocFilter] = useState<'ALL' | 'RECEIPT' | 'CERTIFICATE'>('ALL');
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [completedSet, setCompletedSet] = useState<Set<string>>(
    () => new Set(completedLessonIds)
  );
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const visibleDocs =
    docFilter === 'ALL' ? documents : documents.filter((d) => d.doc_type === docFilter);

  const resultMap = new Map<string, ResultRow>();
  results.forEach((r) => resultMap.set(r.course_id, r));

  const handleDownloadDocumentPdf = async (doc: StudentDocumentRecord) => {
    setDownloadingId(doc.id);
    const { data: fileBlob, error } = await supabase.storage
      .from('student-documents')
      .download(doc.file_path);
    setDownloadingId(null);

    if (error || !fileBlob) {
      alert(error?.message || 'Could not download document.');
      return;
    }

    const baseName =
      doc.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'document';

    if (fileBlob.type === 'application/pdf' || doc.file_name.toLowerCase().endsWith('.pdf')) {
      triggerDownload(new Blob([fileBlob], { type: 'application/pdf' }), `${baseName}.pdf`);
      return;
    }

    const summaryPdf = buildSimplePdfBlob(
      `Haneef Institute - ${doc.doc_type}`,
      `Document: ${doc.title} | Issued: ${new Date(doc.created_at).toLocaleDateString()}`,
      [
        `Student ID: ${studentId}`,
        doc.course_title ? `Course: ${doc.course_title}` : 'Course: General / Institute',
        doc.reference_no ? `Reference No: ${doc.reference_no}` : 'Reference No: N/A',
        `Original File: ${doc.file_name}`,
      ]
    );
    triggerDownload(summaryPdf, `${baseName}.pdf`);
  };

  const handleDownloadResultsPdf = () => {
    const lines: string[] = [];
    courses.forEach((course) => {
      const cLessons = lessons.filter((l) => l.course_id === course.id);
      const doneCount = cLessons.filter((l) => completedSet.has(l.id)).length;
      const progressPct =
        cLessons.length > 0 ? Math.round((doneCount / cLessons.length) * 100) : 0;
      const res = resultMap.get(course.id);

      lines.push(
        `Course: ${course.title} | Progress: ${progressPct}% (${doneCount}/${cLessons.length}) | Grade: ${res?.grade_letter || 'Pending'}${
          res?.score !== null && res?.score !== undefined ? ` (${res.score}%)` : ''
        } | Status: ${res?.status || 'IN_PROGRESS'}`
      );
      if (res?.remarks) {
        lines.push(`   Remarks: ${res.remarks}`);
      }
    });

    const pdfBlob = buildSimplePdfBlob(
      'Haneef Institute - Student Progress & Results',
      `Student: ${studentEmail || studentId} | Generated: ${new Date().toLocaleDateString()}`,
      lines.length > 0 ? lines : ['No course progress or grades recorded yet.']
    );
    triggerDownload(pdfBlob, 'student-results-and-progress.pdf');
  };

  const handleToggleLesson = async (courseId: string, lessonId: string) => {
    setTogglingId(lessonId);
    const alreadyDone = completedSet.has(lessonId);

    if (alreadyDone) {
      const { error } = await supabase
        .from('lesson_progress')
        .delete()
        .eq('student_id', studentId)
        .eq('lesson_id', lessonId);

      if (!error) {
        setCompletedSet((prev) => {
          const next = new Set(prev);
          next.delete(lessonId);
          return next;
        });
        router.refresh();
      }
    } else {
      const { error } = await supabase.from('lesson_progress').insert({
        student_id: studentId,
        course_id: courseId,
        lesson_id: lessonId,
      });

      if (!error) {
        setCompletedSet((prev) => {
          const next = new Set(prev);
          next.add(lessonId);
          return next;
        });
        router.refresh();
      }
    }

    setTogglingId(null);
  };

  return (
    <div className="space-y-8">
      {/* Top Section Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'ALL', label: 'Documents & Results' },
            { id: 'DOCUMENTS', label: `Receipts & Certificates (${documents.length})` },
            { id: 'RESULTS', label: `Course Results & Progress (${courses.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSection(tab.id as any)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition ${
                section === tab.id
                  ? 'bg-[#661275] text-white shadow-sm'
                  : 'bg-white text-gray-600 border border-gray-200 hover:bg-slate-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleDownloadResultsPdf}
          className="px-4 py-2.5 rounded-xl text-xs font-bold bg-[#d4aa04] hover:bg-[#be9803] text-[#661275] transition shadow-sm"
        >
          Download Results (.PDF)
        </button>
      </div>

      {/* DOCUMENTS SUB-SECTION */}
      {(section === 'ALL' || section === 'DOCUMENTS') && (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-[#661275]">
                Payment Receipts &amp; Certificates
              </h2>
              <p className="text-xs text-gray-400">
                Official documents issued by the Secretary (downloaded as .PDF).
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'ALL', label: `All (${documents.length})` },
                {
                  id: 'RECEIPT',
                  label: `Receipts (${documents.filter((d) => d.doc_type === 'RECEIPT').length})`,
                },
                {
                  id: 'CERTIFICATE',
                  label: `Certificates (${documents.filter((d) => d.doc_type === 'CERTIFICATE').length})`,
                },
              ].map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setDocFilter(pill.id as any)}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition ${
                    docFilter === pill.id
                      ? 'bg-amber-100 text-[#661275] border border-[#d4aa04]'
                      : 'bg-white text-gray-500 border border-gray-200 hover:bg-slate-50'
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>
          </div>

          {visibleDocs.length === 0 ? (
            <div className="bg-white rounded-3xl border border-gray-100 p-8 text-center space-y-1.5">
              <p className="text-sm font-bold text-gray-700">No documents available yet</p>
              <p className="text-xs text-gray-400">
                Payment receipts and completion certificates issued by the Secretary will appear here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {visibleDocs.map((doc) => (
                <div
                  key={doc.id}
                  className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-lg font-bold text-[10px] uppercase ${
                          doc.doc_type === 'CERTIFICATE'
                            ? 'bg-amber-100 text-amber-900'
                            : 'bg-purple-100 text-[#661275]'
                        }`}
                      >
                        {doc.doc_type === 'CERTIFICATE'
                          ? 'Completion Certificate'
                          : 'Payment Receipt'}
                      </span>
                      <span className="text-[11px] text-gray-400">
                        {new Date(doc.created_at).toLocaleDateString()}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-gray-800">{doc.title}</h3>
                    {doc.course_title && (
                      <p className="text-xs text-gray-500">Course: {doc.course_title}</p>
                    )}
                    {doc.reference_no && (
                      <p className="text-[11px] font-mono text-gray-400">
                        Ref: {doc.reference_no}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDownloadDocumentPdf(doc)}
                    disabled={downloadingId === doc.id}
                    className="w-full bg-[#661275] hover:bg-[#520e5e] text-white font-bold text-xs py-2.5 px-4 rounded-xl transition disabled:opacity-50"
                  >
                    {downloadingId === doc.id
                      ? 'Preparing .PDF...'
                      : 'Download Document (.PDF)'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* RESULTS & PROGRESS SUB-SECTION */}
      {(section === 'ALL' || section === 'RESULTS') && (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-[#661275]">
                Course Progress &amp; Grades
              </h2>
              <p className="text-xs text-gray-400">
                Check off completed lessons to track your progress and view or download your grades as .PDF.
              </p>
            </div>
          </div>

          {courses.length === 0 ? (
            <div className="bg-white rounded-3xl border border-gray-100 p-8 text-center space-y-1.5">
              <p className="text-sm font-bold text-gray-700">No course results or progress yet</p>
              <p className="text-xs text-gray-400">
                Your enrolled courses, lesson completion progress, and grades will show here.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {courses.map((course) => {
                const cLessons = lessons.filter((l) => l.course_id === course.id);
                const doneCount = cLessons.filter((l) => completedSet.has(l.id)).length;
                const progressPct =
                  cLessons.length > 0 ? Math.round((doneCount / cLessons.length) * 100) : 0;
                const res = resultMap.get(course.id);

                return (
                  <div
                    key={course.id}
                    className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h3 className="text-base font-bold text-[#661275]">{course.title}</h3>
                        <p className="text-xs text-gray-400">
                          {doneCount} of {cLessons.length} lessons completed ({progressPct}%)
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={`px-3 py-1 rounded-xl text-xs font-bold ${
                            res?.status === 'COMPLETED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-purple-100 text-[#661275]'
                          }`}
                        >
                          {res?.status === 'COMPLETED' ? 'Completed' : 'In Progress'}
                        </span>

                        <span className="px-3 py-1 rounded-xl bg-amber-50 border border-[#d4aa04]/40 text-xs font-bold text-gray-800">
                          Grade: {res?.grade_letter || 'Pending'}
                          {res?.score !== null && res?.score !== undefined
                            ? ` (${res.score}%)`
                            : ''}
                        </span>
                      </div>
                    </div>

                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#661275] transition-all duration-300"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>

                    {res?.remarks && (
                      <div className="p-3 rounded-2xl bg-slate-50 border border-gray-100 text-xs text-gray-600">
                        <strong className="text-[#661275]">Instructor / Exam Note:</strong>{' '}
                        {res.remarks}
                      </div>
                    )}

                    {cLessons.length > 0 && (
                      <div className="pt-2 border-t border-gray-100 space-y-2">
                        <div className="text-[11px] font-bold uppercase text-gray-400">
                          Study Progress Checklist
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {cLessons.map((les) => {
                            const checked = completedSet.has(les.id);
                            return (
                              <label
                                key={les.id}
                                className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-xs cursor-pointer transition ${
                                  checked
                                    ? 'bg-emerald-50/60 border-emerald-200 text-gray-800'
                                    : 'bg-slate-50 border-gray-100 text-gray-700 hover:bg-purple-50/40'
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  disabled={togglingId === les.id}
                                  onChange={() => handleToggleLesson(course.id, les.id)}
                                  className="rounded accent-[#661275]"
                                />
                                <span
                                  className={
                                    checked ? 'line-through text-gray-500' : 'font-medium'
                                  }
                                >
                                  {les.title}
                                </span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}