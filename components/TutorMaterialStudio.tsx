'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';

const ALLOWED_EXTS: Record<string, string[]> = {
  image: ['jpg', 'jpeg', 'png', 'webp', 'gif'],
  audio: ['mp3', 'wav', 'ogg', 'm4a', 'aac'],
  document: ['pdf', 'txt', 'md', 'doc', 'docx', 'csv'],
};

const BLOCKED_VIDEO_EXTS = ['mp4', 'mov', 'avi', 'mkv', 'webm', 'flv', 'wmv'];

interface CourseOption {
  id: string;
  title: string;
}

export default function TutorMaterialStudio({
  initialCourses,
}: {
  initialCourses: CourseOption[];
}) {
  const supabase = createClient();

  const [courses, setCourses] = useState<CourseOption[]>(initialCourses);
  const [selectedCourse, setSelectedCourse] = useState(initialCourses[0]?.id || '');
  const [customSlug, setCustomSlug] = useState('');
  const [title, setTitle] = useState('');
  const [materialType, setMaterialType] = useState<'text' | 'image' | 'audio' | 'document'>('text');
  const [contentText, setContentText] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [lessons, setLessons] = useState<any[]>([]);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);

  const activeCourseKey = selectedCourse === '__custom__' ? customSlug.trim().toLowerCase().replace(/\s+/g, '-') : selectedCourse;

  useEffect(() => {
    if (activeCourseKey) {
      fetchLessons(activeCourseKey);
    } else {
      setLessons([]);
    }
  }, [activeCourseKey]);

  const fetchLessons = async (courseKey: string) => {
    const { data } = await supabase
      .from('lessons')
      .select('*')
      .eq('course_id', courseKey)
      .order('created_at', { ascending: true });
    setLessons(data || []);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0] || null;
    setStatus(null);
    if (!picked) {
      setFile(null);
      return;
    }

    const ext = picked.name.split('.').pop()?.toLowerCase() || '';
    if (BLOCKED_VIDEO_EXTS.includes(ext) || picked.type.startsWith('video/')) {
      e.target.value = '';
      setFile(null);
      setStatus({
        ok: false,
        text: 'Video uploads are disabled to save storage space. Use Audio, Image, Document, or Text instead.',
      });
      return;
    }

    if (materialType !== 'text') {
      const allowed = ALLOWED_EXTS[materialType] || [];
      if (!allowed.includes(ext)) {
        e.target.value = '';
        setFile(null);
        setStatus({
          ok: false,
          text: `Invalid file for ${materialType}. Allowed formats: ${allowed.join(', ')}`,
        });
        return;
      }
    }

    setFile(picked);
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCourseKey) {
      setStatus({ ok: false, text: 'Please select or enter a course first.' });
      return;
    }

    setSaving(true);
    setStatus(null);

    try {
      let fileUrl: string | null = null;

      if (materialType !== 'text') {
        if (!file) {
          throw new Error(`Please attach a ${materialType} file before publishing.`);
        }
        const ext = file.name.split('.').pop()?.toLowerCase() || 'bin';
        const fileName = `${materialType}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}.${ext}`;
        const filePath = `courses/${activeCourseKey}/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('public-content')
          .upload(filePath, file);

        if (uploadError) throw uploadError;

        const { data: pubUrl } = supabase.storage
          .from('public-content')
          .getPublicUrl(filePath);

        fileUrl = pubUrl.publicUrl;
      }

      const { error: insertError } = await supabase.from('lessons').insert({
        course_id: activeCourseKey,
        title: title.trim(),
        content_text: contentText.trim() || null,
        file_url: fileUrl,
        file_type: materialType,
      });

      if (insertError) throw insertError;

      setStatus({ ok: true, text: 'Material published! Students can now view it in their classroom.' });
      setTitle('');
      setContentText('');
      setFile(null);
      await fetchLessons(activeCourseKey);
    } catch (err: any) {
      setStatus({ ok: false, text: err.message || 'Failed to publish course material.' });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteLesson = async (lessonId: string) => {
    await supabase.from('lessons').delete().eq('id', lessonId);
    setLessons((prev) => prev.filter((l) => l.id !== lessonId));
  };

  const acceptTypes =
    materialType === 'image'
      ? 'image/*'
      : materialType === 'audio'
      ? 'audio/*'
      : materialType === 'document'
      ? '.pdf,.txt,.md,.doc,.docx,.csv'
      : '';

  return (
    <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="p-6 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
        <div>
          <h2 className="text-base font-bold text-[#661275]">Publish Course Materials</h2>
          <p className="text-xs text-gray-400">
            Upload audio notes, images, documents, or text lessons (video uploads disabled to save storage).
          </p>
        </div>
      </div>

      <form onSubmit={handlePublish} className="p-6 space-y-4">
        {status && (
          <div
            className={`p-3.5 rounded-xl text-xs font-semibold border ${
              status.ok
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-rose-50 text-rose-800 border-rose-200'
            }`}
          >
            {status.text}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Target Course</label>
            <select
              value={selectedCourse}
              onChange={(e) => setSelectedCourse(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs font-semibold bg-white text-gray-700"
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
              <option value="__custom__">+ Enter Course Slug Manually</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Content Format</label>
            <select
              value={materialType}
              onChange={(e) => {
                setMaterialType(e.target.value as any);
                setFile(null);
              }}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs font-semibold bg-white text-gray-700"
            >
              <option value="text">Text Lesson / Study Notes</option>
              <option value="audio">Audio / Voice Note (MP3, WAV, M4A)</option>
              <option value="image">Image / Diagram (JPG, PNG, WEBP)</option>
              <option value="document">Document File (PDF, DOC, TXT, MD)</option>
            </select>
          </div>
        </div>

        {selectedCourse === '__custom__' && (
          <div>
            <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Course Slug</label>
            <input
              type="text"
              required
              value={customSlug}
              onChange={(e) => setCustomSlug(e.target.value)}
              placeholder="e.g., tajweed-quran-studies"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs"
            />
          </div>
        )}

        <div>
          <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Lesson / Material Title</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Lesson 1: Rules of Noon Sakinah & Tanween"
            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-gray-500 mb-1">
            {materialType === 'text' ? 'Lesson Content' : 'Caption / Instructions (Optional)'}
          </label>
          <textarea
            rows={4}
            required={materialType === 'text'}
            value={contentText}
            onChange={(e) => setContentText(e.target.value)}
            placeholder="Write study notes, explanations, or instructions for students..."
            className="w-full px-4 py-3 rounded-xl border border-gray-200 text-xs"
          />
        </div>

        {materialType !== 'text' && (
          <div>
            <label className="block text-xs font-bold uppercase text-gray-500 mb-1">
              Select {materialType} file
            </label>
            <input
              type="file"
              accept={acceptTypes}
              onChange={handleFileChange}
              className="w-full text-xs text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:font-bold file:bg-purple-50 file:text-[#661275]"
            />
          </div>
        )}

        <button
          type="submit"
          disabled={saving}
          className="w-full bg-[#661275] hover:bg-[#520e5e] text-white font-bold text-xs py-3 rounded-xl transition disabled:opacity-50"
        >
          {saving ? 'Publishing Material...' : 'Publish to Course Classroom'}
        </button>
      </form>

      {/* Published Lessons Preview for Selected Course */}
      <div className="p-6 bg-slate-50/70 border-t border-gray-100 space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500">
          Published in this course ({lessons.length})
        </h3>
        {lessons.length === 0 ? (
          <p className="text-xs text-gray-400">No materials uploaded yet for this course.</p>
        ) : (
          <div className="space-y-2">
            {lessons.map((item) => (
              <div
                key={item.id}
                className="bg-white p-3.5 rounded-xl border border-gray-100 flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="px-2 py-0.5 rounded bg-purple-50 text-[#661275] font-bold uppercase text-[10px]">
                    {item.file_type}
                  </span>
                  <span className="font-semibold text-gray-800 truncate">{item.title}</span>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  {item.file_url && (
                    <a href={item.file_url} target="_blank" rel="noreferrer" className="text-[#661275] font-bold hover:underline">
                      Open
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDeleteLesson(item.id)}
                    className="text-rose-600 font-bold hover:underline"
                  >
                    Remove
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