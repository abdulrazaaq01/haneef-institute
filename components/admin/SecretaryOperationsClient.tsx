'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';

interface MemberOption {
  id: string;
  full_name: string;
  email: string;
}

interface CourseOption {
  id: string;
  title: string;
}

interface EnrollmentItem {
  id: string;
  user_id: string;
  course_id: string;
  status?: string | null;
  created_at?: string | null;
}

interface NoticeItem {
  id: string;
  title: string;
  body: string;
  audience?: string | null;
  created_at?: string | null;
}

export default function SecretaryOperationsClient({
  members,
  courses,
  enrollments,
  notices,
  currentUserId,
  missingEnrollmentsTable = false,
  missingNoticesTable = false,
}: {
  members: MemberOption[];
  courses: CourseOption[];
  enrollments: EnrollmentItem[];
  notices: NoticeItem[];
  currentUserId: string;
  missingEnrollmentsTable?: boolean;
  missingNoticesTable?: boolean;
}) {
  const supabase = createClient();
  const router = useRouter();

  // Enrollment state
  const [selectedUserId, setSelectedUserId] = useState(members[0]?.id || '');
  const [selectedCourseId, setSelectedCourseId] = useState(courses[0]?.id || '');
  const [enrolling, setEnrolling] = useState(false);
  const [enrollMsg, setEnrollMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // Notice state
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeAudience, setNoticeAudience] = useState<'ALL' | 'STUDENTS' | 'STAFF'>('ALL');
  const [noticeBody, setNoticeBody] = useState('');
  const [postingNotice, setPostingNotice] = useState(false);
  const [noticeMsg, setNoticeMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const memberMap = new Map<string, MemberOption>();
  members.forEach((m) => memberMap.set(m.id, m));

  const courseMap = new Map<string, CourseOption>();
  courses.forEach((c) => courseMap.set(c.id, c));

  const handleEnroll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserId || !selectedCourseId) return;

    setEnrolling(true);
    setEnrollMsg(null);

    try {
      const { error } = await supabase.from('enrollments').insert({
        user_id: selectedUserId,
        course_id: selectedCourseId,
        status: 'ACTIVE',
      });

      if (error) {
        if (error.code === '23505') {
          setEnrollMsg({ ok: false, text: 'This member is already enrolled in that course.' });
        } else {
          throw error;
        }
      } else {
        setEnrollMsg({ ok: true, text: 'Student enrolled in course.' });
        router.refresh();
      }
    } catch (err: any) {
      setEnrollMsg({ ok: false, text: err?.message || 'Could not enroll student.' });
    } finally {
      setEnrolling(false);
    }
  };

  const handleRemoveEnrollment = async (enrollmentId: string) => {
    setEnrollMsg(null);
    const { error } = await supabase.from('enrollments').delete().eq('id', enrollmentId);
    if (error) {
      setEnrollMsg({ ok: false, text: error.message || 'Could not remove enrollment.' });
    } else {
      setEnrollMsg({ ok: true, text: 'Enrollment removed.' });
      router.refresh();
    }
  };

  const handleCreateNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noticeTitle.trim() || !noticeBody.trim()) return;

    setPostingNotice(true);
    setNoticeMsg(null);

    try {
      const { error } = await supabase.from('announcements').insert({
        title: noticeTitle.trim(),
        body: noticeBody.trim(),
        audience: noticeAudience,
        created_by: currentUserId,
      });

      if (error) throw error;

      setNoticeTitle('');
      setNoticeBody('');
      setNoticeMsg({ ok: true, text: 'Official notice published.' });
      router.refresh();
    } catch (err: any) {
      setNoticeMsg({ ok: false, text: err?.message || 'Could not publish notice.' });
    } finally {
      setPostingNotice(false);
    }
  };

  const handleDeleteNotice = async (id: string) => {
    setNoticeMsg(null);
    const { error } = await supabase.from('announcements').delete().eq('id', id);
    if (error) {
      setNoticeMsg({ ok: false, text: error.message || 'Could not delete notice.' });
    } else {
      setNoticeMsg({ ok: true, text: 'Notice removed.' });
      router.refresh();
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* 1. Course Enrollment Management */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 space-y-5">
        <div>
          <h2 className="text-base font-bold text-[#661275]">Course Enrollment Desk</h2>
          <p className="text-xs text-gray-400">
            Enroll students into courses or manage active course enrollments.
          </p>
        </div>

        {missingEnrollmentsTable ? (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
            The <code>enrollments</code> table was not found yet. Run the SQL snippet below to enable course enrollments.
          </div>
        ) : (
          <>
            {enrollMsg && (
              <div
                className={`p-3 rounded-xl text-xs font-semibold border ${
                  enrollMsg.ok
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-rose-50 text-rose-800 border-rose-200'
                }`}
              >
                {enrollMsg.text}
              </div>
            )}

            <form onSubmit={handleEnroll} className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold uppercase text-gray-500 mb-1">
                  Student / Member
                </label>
                <select
                  value={selectedUserId}
                  onChange={(e) => setSelectedUserId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs bg-white text-gray-700"
                >
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.full_name} ({m.email})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-gray-500 mb-1">
                  Course
                </label>
                <select
                  value={selectedCourseId}
                  onChange={(e) => setSelectedCourseId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs bg-white text-gray-700"
                >
                  {courses.length === 0 ? (
                    <option value="">No courses found</option>
                  ) : (
                    courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))
                  )}
                </select>
              </div>

              <button
                type="submit"
                disabled={enrolling || !selectedUserId || !selectedCourseId}
                className="w-full bg-[#661275] hover:bg-[#520e5e] text-white font-bold text-xs py-3 px-4 rounded-xl transition disabled:opacity-50"
              >
                {enrolling ? 'Enrolling...' : 'Enroll in Course'}
              </button>
            </form>

            <div className="pt-2 border-t border-gray-100 space-y-2 max-h-64 overflow-y-auto">
              <div className="text-[11px] font-bold uppercase text-gray-400">
                Recent Enrollments ({enrollments.length})
              </div>
              {enrollments.length === 0 ? (
                <p className="text-xs text-gray-400 py-3">No enrollments recorded yet.</p>
              ) : (
                enrollments.slice(0, 15).map((enr) => {
                  const mem = memberMap.get(enr.user_id);
                  const crs = courseMap.get(enr.course_id);
                  return (
                    <div
                      key={enr.id}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-gray-800 truncate">
                          {mem?.full_name || mem?.email || enr.user_id}
                        </div>
                        <div className="text-[11px] text-[#661275] font-semibold truncate">
                          {crs?.title || enr.course_id}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveEnrollment(enr.id)}
                        className="text-[11px] font-bold text-rose-600 hover:underline shrink-0"
                      >
                        Remove
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </>
        )}
      </div>

      {/* 2. Official Notices & Circulars */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 space-y-5">
        <div>
          <h2 className="text-base font-bold text-[#661275]">Official Notices &amp; Circulars</h2>
          <p className="text-xs text-gray-400">
            Post institute announcements for students, staff, or everyone.
          </p>
        </div>

        {missingNoticesTable ? (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
            The <code>announcements</code> table was not found yet. Run the SQL snippet below to enable notices.
          </div>
        ) : (
          <>
            {noticeMsg && (
              <div
                className={`p-3 rounded-xl text-xs font-semibold border ${
                  noticeMsg.ok
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-rose-50 text-rose-800 border-rose-200'
                }`}
              >
                {noticeMsg.text}
              </div>
            )}

            <form onSubmit={handleCreateNotice} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold uppercase text-gray-500 mb-1">
                    Notice Title
                  </label>
                  <input
                    type="text"
                    value={noticeTitle}
                    onChange={(e) => setNoticeTitle(e.target.value)}
                    placeholder="e.g., Semester Registration & Orientation"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs text-gray-700"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-gray-500 mb-1">
                    Audience
                  </label>
                  <select
                    value={noticeAudience}
                    onChange={(e) => setNoticeAudience(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs bg-white text-gray-700"
                  >
                    <option value="ALL">ALL</option>
                    <option value="STUDENTS">STUDENTS</option>
                    <option value="STAFF">STAFF</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-gray-500 mb-1">
                  Message / Circular Body
                </label>
                <textarea
                  rows={3}
                  value={noticeBody}
                  onChange={(e) => setNoticeBody(e.target.value)}
                  placeholder="Write official notice details..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs text-gray-700"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={postingNotice}
                className="w-full bg-[#d4aa04] hover:bg-[#be9803] text-[#661275] font-bold text-xs py-3 px-4 rounded-xl transition disabled:opacity-50"
              >
                {postingNotice ? 'Publishing...' : 'Publish Notice'}
              </button>
            </form>

            <div className="pt-2 border-t border-gray-100 space-y-2.5 max-h-64 overflow-y-auto">
              <div className="text-[11px] font-bold uppercase text-gray-400">
                Recent Notices ({notices.length})
              </div>
              {notices.length === 0 ? (
                <p className="text-xs text-gray-400 py-3">No notices published yet.</p>
              ) : (
                notices.map((n) => (
                  <div
                    key={n.id}
                    className="p-3 rounded-xl bg-slate-50 border border-gray-100 space-y-1 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="font-bold text-gray-800">{n.title}</div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="px-2 py-0.5 rounded-md bg-purple-100 text-[#661275] font-bold text-[10px]">
                          {n.audience || 'ALL'}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDeleteNotice(n.id)}
                          className="text-[11px] font-bold text-rose-600 hover:underline"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                    <p className="text-gray-600 whitespace-pre-line">{n.body}</p>
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}