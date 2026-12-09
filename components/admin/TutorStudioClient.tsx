'use client';

import { useMemo, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';

export interface CourseRecord {
  id: string;
  title: string;
  slug: string;
  category: string;
  description: string;
  level: string;
  is_published: boolean;
}

export interface LessonRecord {
  id: string;
  course_id: string;
  title: string;
  sort_order: number;
  content_type: string;
  body: string;
  resource_url?: string | null;
}

export interface FormFieldDef {
  name: string;
  label: string;
  type: 'text' | 'email' | 'tel' | 'textarea' | 'select';
  required: boolean;
  options?: string[];
}

export interface EventFormRecord {
  id: string;
  title: string;
  slug: string;
  event_date?: string | null;
  description: string;
  fields: FormFieldDef[];
  is_open: boolean;
}

export interface EventSubmissionRecord {
  id: string;
  form_id: string;
  answers: Record<string, any>;
  submitted_at: string;
}

function toSlug(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export default function TutorStudioClient({
  courses,
  lessons,
  forms,
  submissions,
  currentUserId,
}: {
  courses: CourseRecord[];
  lessons: LessonRecord[];
  forms: EventFormRecord[];
  submissions: EventSubmissionRecord[];
  currentUserId: string;
}) {
  const supabase = createClient();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<'COURSES' | 'FORMS' | 'SUBMISSIONS'>('COURSES');
  const [statusBanner, setStatusBanner] = useState<{ ok: boolean; text: string } | null>(null);

  // --- Course Creation State ---
  const [courseTitle, setCourseTitle] = useState('');
  const [courseCategory, setCourseCategory] = useState('Islamic & Academic');
  const [courseLevel, setCourseLevel] = useState('Beginner');
  const [courseDesc, setCourseDesc] = useState('');
  const [savingCourse, setSavingCourse] = useState(false);

  // --- Lesson Creation State ---
  const [selectedCourseId, setSelectedCourseId] = useState(courses[0]?.id || '');
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonType, setLessonType] = useState<'READING' | 'VIDEO' | 'ASSIGNMENT'>('READING');
  const [lessonOrder, setLessonOrder] = useState(1);
  const [lessonUrl, setLessonUrl] = useState('');
  const [lessonBody, setLessonBody] = useState('');
  const [savingLesson, setSavingLesson] = useState(false);

  // --- Event Form Builder State ---
  const [formTitle, setFormTitle] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [newFieldLabel, setNewFieldLabel] = useState('');
  const [newFieldType, setNewFieldType] = useState<FormFieldDef['type']>('text');
  const [newFieldRequired, setNewFieldRequired] = useState(true);
  const [newFieldOptions, setNewFieldOptions] = useState('');
  const [builderFields, setBuilderFields] = useState<FormFieldDef[]>([
    { name: 'full_name', label: 'Full Name', type: 'text', required: true },
    { name: 'email', label: 'Email Address', type: 'email', required: true },
  ]);
  const [savingForm, setSavingForm] = useState(false);

  // --- Submissions Filter State ---
  const [selectedFormFilter, setSelectedFormFilter] = useState<string>('ALL');

  const courseLessons = useMemo(
    () => lessons.filter((l) => l.course_id === selectedCourseId),
    [lessons, selectedCourseId]
  );

  const formMap = useMemo(() => {
    const map = new Map<string, EventFormRecord>();
    forms.forEach((f) => map.set(f.id, f));
    return map;
  }, [forms]);

  const filteredSubmissions = useMemo(() => {
    if (selectedFormFilter === 'ALL') return submissions;
    return submissions.filter((s) => s.form_id === selectedFormFilter);
  }, [submissions, selectedFormFilter]);

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseTitle.trim()) return;
    setSavingCourse(true);
    setStatusBanner(null);

    const slug = `${toSlug(courseTitle)}-${Date.now().toString().slice(-4)}`;
    const { data, error } = await supabase
      .from('courses')
      .insert({
        title: courseTitle.trim(),
        slug,
        category: courseCategory.trim() || 'General',
        level: courseLevel,
        description: courseDesc.trim(),
        is_published: true,
        created_by: currentUserId,
      })
      .select()
      .single();

    setSavingCourse(false);
    if (error) {
      setStatusBanner({ ok: false, text: error.message });
    } else {
      setCourseTitle('');
      setCourseDesc('');
      if (data?.id) setSelectedCourseId(data.id);
      setStatusBanner({ ok: true, text: 'Course published! You can now add lessons below.' });
      router.refresh();
    }
  };

  const handleCreateLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourseId || !lessonTitle.trim()) return;
    setSavingLesson(true);
    setStatusBanner(null);

    const { error } = await supabase.from('course_lessons').insert({
      course_id: selectedCourseId,
      title: lessonTitle.trim(),
      sort_order: Number(lessonOrder) || 1,
      content_type: lessonType,
      body: lessonBody.trim(),
      resource_url: lessonUrl.trim() || null,
      created_by: currentUserId,
    });

    setSavingLesson(false);
    if (error) {
      setStatusBanner({ ok: false, text: error.message });
    } else {
      setLessonTitle('');
      setLessonBody('');
      setLessonUrl('');
      setLessonOrder((prev) => prev + 1);
      setStatusBanner({ ok: true, text: 'Lesson added to course.' });
      router.refresh();
    }
  };

  const handleDeleteLesson = async (id: string) => {
    const { error } = await supabase.from('course_lessons').delete().eq('id', id);
    if (error) {
      setStatusBanner({ ok: false, text: error.message });
    } else {
      setStatusBanner({ ok: true, text: 'Lesson deleted.' });
      router.refresh();
    }
  };

  const handleAddField = () => {
    if (!newFieldLabel.trim()) return;
    const baseName = toSlug(newFieldLabel).replace(/-/g, '_') || `field_${builderFields.length + 1}`;
    const uniqueName = builderFields.some((f) => f.name === baseName)
      ? `${baseName}_${builderFields.length + 1}`
      : baseName;

    const field: FormFieldDef = {
      name: uniqueName,
      label: newFieldLabel.trim(),
      type: newFieldType,
      required: newFieldRequired,
      ...(newFieldType === 'select'
        ? {
            options: newFieldOptions
              .split(',')
              .map((o) => o.trim())
              .filter(Boolean),
          }
        : {}),
    };

    setBuilderFields((prev) => [...prev, field]);
    setNewFieldLabel('');
    setNewFieldOptions('');
  };

  const handleRemoveField = (name: string) => {
    setBuilderFields((prev) => prev.filter((f) => f.name !== name));
  };

  const handleCreateEventForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || builderFields.length === 0) return;
    setSavingForm(true);
    setStatusBanner(null);

    const slug = `${toSlug(formTitle)}-${Date.now().toString().slice(-4)}`;
    const { error } = await supabase.from('event_forms').insert({
      title: formTitle.trim(),
      slug,
      event_date: eventDate.trim() || null,
      description: formDesc.trim(),
      fields: builderFields,
      is_open: true,
      created_by: currentUserId,
    });

    setSavingForm(false);
    if (error) {
      setStatusBanner({ ok: false, text: error.message });
    } else {
      setFormTitle('');
      setEventDate('');
      setFormDesc('');
      setBuilderFields([
        { name: 'full_name', label: 'Full Name', type: 'text', required: true },
        { name: 'email', label: 'Email Address', type: 'email', required: true },
      ]);
      setStatusBanner({ ok: true, text: 'Event form created! Shareable at /events/[slug].' });
      router.refresh();
    }
  };

  const handleToggleFormOpen = async (form: EventFormRecord) => {
    const { error } = await supabase
      .from('event_forms')
      .update({ is_open: !form.is_open })
      .eq('id', form.id);

    if (error) {
      setStatusBanner({ ok: false, text: error.message });
    } else {
      router.refresh();
    }
  };

  return (
    <div className="space-y-6">
      {/* Mode Switcher Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'COURSES', label: `Courses & Content (${courses.length})` },
          { id: 'FORMS', label: `Event Form Builder (${forms.length})` },
          { id: 'SUBMISSIONS', label: `Submitted Forms (${submissions.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setActiveTab(tab.id as any);
              setStatusBanner(null);
            }}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition ${
              activeTab === tab.id
                ? 'bg-[#661275] text-white shadow-sm'
                : 'bg-white text-gray-600 border border-gray-200 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {statusBanner && (
        <div
          className={`p-3.5 rounded-2xl text-xs font-semibold border ${
            statusBanner.ok
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-rose-50 text-rose-800 border-rose-200'
          }`}
        >
          {statusBanner.text}
        </div>
      )}

      {/* TAB 1: COURSES & COURSE CONTENT */}
      {activeTab === 'COURSES' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Create Course */}
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 space-y-4">
            <div>
              <h2 className="text-base font-bold text-[#661275]">Create New Course</h2>
              <p className="text-xs text-gray-400">Publish a course directly to the catalog.</p>
            </div>

            <form onSubmit={handleCreateCourse} className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold uppercase text-gray-500 mb-1">
                  Course Title
                </label>
                <input
                  type="text"
                  value={courseTitle}
                  onChange={(e) => setCourseTitle(e.target.value)}
                  placeholder="e.g., Arabic Morphology (Sarf) Foundations"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-gray-500 mb-1">
                    Category
                  </label>
                  <input
                    type="text"
                    value={courseCategory}
                    onChange={(e) => setCourseCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-gray-500 mb-1">
                    Level
                  </label>
                  <select
                    value={courseLevel}
                    onChange={(e) => setCourseLevel(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs bg-white"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-gray-500 mb-1">
                  Course Description
                </label>
                <textarea
                  rows={3}
                  value={courseDesc}
                  onChange={(e) => setCourseDesc(e.target.value)}
                  placeholder="What will students learn in this course?"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs"
                />
              </div>

              <button
                type="submit"
                disabled={savingCourse}
                className="w-full bg-[#661275] hover:bg-[#520e5e] text-white font-bold text-xs py-3 px-4 rounded-xl transition disabled:opacity-50"
              >
                {savingCourse ? 'Publishing Course...' : 'Publish Course'}
              </button>
            </form>
          </div>

          {/* Add Course Content / Lessons */}
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 space-y-4">
            <div>
              <h2 className="text-base font-bold text-[#661275]">Add Course Content (Lessons)</h2>
              <p className="text-xs text-gray-400">Attach structured lessons, notes, or media links to any course.</p>
            </div>

            <form onSubmit={handleCreateLesson} className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold uppercase text-gray-500 mb-1">
                  Target Course
                </label>
                <select
                  value={selectedCourseId}
                  onChange={(e) => setSelectedCourseId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs bg-white"
                >
                  {courses.length === 0 ? (
                    <option value="">Create a course first</option>
                  ) : (
                    courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold uppercase text-gray-500 mb-1">
                    Lesson Title
                  </label>
                  <input
                    type="text"
                    value={lessonTitle}
                    onChange={(e) => setLessonTitle(e.target.value)}
                    placeholder="Lesson 1: Introduction & Trilateral Roots"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-gray-500 mb-1">
                    Order #
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={lessonOrder}
                    onChange={(e) => setLessonOrder(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-gray-500 mb-1">
                    Content Type
                  </label>
                  <select
                    value={lessonType}
                    onChange={(e) => setLessonType(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs bg-white"
                  >
                    <option value="READING">READING</option>
                    <option value="VIDEO">VIDEO</option>
                    <option value="ASSIGNMENT">ASSIGNMENT</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-gray-500 mb-1">
                    Resource / Video URL (Optional)
                  </label>
                  <input
                    type="url"
                    value={lessonUrl}
                    onChange={(e) => setLessonUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-gray-500 mb-1">
                  Lesson Notes / Content
                </label>
                <textarea
                  rows={3}
                  value={lessonBody}
                  onChange={(e) => setLessonBody(e.target.value)}
                  placeholder="Write lesson explanation, examples, or instructions..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs"
                />
              </div>

              <button
                type="submit"
                disabled={savingLesson || !selectedCourseId}
                className="w-full bg-[#d4aa04] hover:bg-[#be9803] text-[#661275] font-bold text-xs py-3 px-4 rounded-xl transition disabled:opacity-50"
              >
                {savingLesson ? 'Adding Lesson...' : 'Add Lesson to Course'}
              </button>
            </form>

            {/* Existing Lessons for Selected Course */}
            <div className="pt-3 border-t border-gray-100 space-y-2 max-h-52 overflow-y-auto">
              <div className="text-[11px] font-bold uppercase text-gray-400">
                Lessons in Selected Course ({courseLessons.length})
              </div>
              {courseLessons.length === 0 ? (
                <p className="text-xs text-gray-400">No lessons added yet.</p>
              ) : (
                courseLessons
                  .sort((a, b) => a.sort_order - b.sort_order)
                  .map((les) => (
                    <div
                      key={les.id}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 text-xs"
                    >
                      <div>
                        <span className="font-bold text-[#661275] mr-2">#{les.sort_order}</span>
                        <span className="font-semibold text-gray-800">{les.title}</span>
                        <span className="ml-2 text-[10px] font-bold px-2 py-0.5 rounded bg-purple-100 text-[#661275]">
                          {les.content_type}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteLesson(les.id)}
                        className="text-[11px] font-bold text-rose-600 hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: EVENT FORM BUILDER */}
      {activeTab === 'FORMS' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 space-y-4">
            <div>
              <h2 className="text-base font-bold text-[#661275]">Create Event Form</h2>
              <p className="text-xs text-gray-400">Build custom registration or feedback forms for institute events.</p>
            </div>

            <form onSubmit={handleCreateEventForm} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-gray-500 mb-1">
                    Event Form Title
                  </label>
                  <input
                    type="text"
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="e.g., Annual Youth Lecture Registration"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-gray-500 mb-1">
                    Event Date (Optional)
                  </label>
                  <input
                    type="text"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    placeholder="e.g., Dec 14, 2026"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-gray-500 mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  placeholder="Brief event details shown on the form page..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs"
                />
              </div>

              {/* Add Field Sub-Panel */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-gray-200/80 space-y-2.5">
                <div className="text-[11px] font-bold uppercase text-[#661275]">Add Form Field</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={newFieldLabel}
                    onChange={(e) => setNewFieldLabel(e.target.value)}
                    placeholder="Field label (e.g., Phone Number)"
                    className="px-3 py-2 rounded-xl border border-gray-200 text-xs bg-white"
                  />
                  <select
                    value={newFieldType}
                    onChange={(e) => setNewFieldType(e.target.value as any)}
                    className="px-3 py-2 rounded-xl border border-gray-200 text-xs bg-white"
                  >
                    <option value="text">Short Text</option>
                    <option value="email">Email</option>
                    <option value="tel">Phone</option>
                    <option value="textarea">Long Text</option>
                    <option value="select">Dropdown Options</option>
                  </select>
                </div>

                {newFieldType === 'select' && (
                  <input
                    type="text"
                    value={newFieldOptions}
                    onChange={(e) => setNewFieldOptions(e.target.value)}
                    placeholder="Comma-separated options (e.g., In-person, Online)"
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs bg-white"
                  />
                )}

                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 text-xs text-gray-700 font-medium">
                    <input
                      type="checkbox"
                      checked={newFieldRequired}
                      onChange={(e) => setNewFieldRequired(e.target.checked)}
                    />
                    Required field
                  </label>
                  <button
                    type="button"
                    onClick={handleAddField}
                    className="px-3 py-1.5 rounded-xl bg-white border border-gray-300 text-xs font-bold text-[#661275] hover:bg-purple-50"
                  >
                    + Add Field
                  </button>
                </div>
              </div>

              {/* Preview of Fields */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-bold uppercase text-gray-400">
                  Form Fields ({builderFields.length})
                </div>
                {builderFields.map((f) => (
                  <div
                    key={f.name}
                    className="flex items-center justify-between px-3 py-2 rounded-xl bg-purple-50/50 border border-purple-100 text-xs"
                  >
                    <div>
                      <span className="font-bold text-gray-800">{f.label}</span>
                      <span className="ml-2 text-[10px] uppercase text-gray-500">
                        ({f.type}{f.required ? ', required' : ''})
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveField(f.name)}
                      className="text-[11px] font-bold text-rose-600 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>

              <button
                type="submit"
                disabled={savingForm}
                className="w-full bg-[#661275] hover:bg-[#520e5e] text-white font-bold text-xs py-3 px-4 rounded-xl transition disabled:opacity-50"
              >
                {savingForm ? 'Creating Event Form...' : 'Publish Event Form'}
              </button>
            </form>
          </div>

          {/* Active Event Forms List */}
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 space-y-3">
            <div>
              <h2 className="text-base font-bold text-[#661275]">Active &amp; Past Event Forms</h2>
              <p className="text-xs text-gray-400">Share links or open/close registrations from the frontend.</p>
            </div>

            {forms.length === 0 ? (
              <p className="text-xs text-gray-400 py-6">No event forms created yet.</p>
            ) : (
              <div className="space-y-3">
                {forms.map((frm) => (
                  <div
                    key={frm.id}
                    className="p-4 rounded-2xl bg-slate-50 border border-gray-100 space-y-2 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-gray-800">{frm.title}</div>
                        <div className="text-[11px] text-gray-400">
                          Link: <code className="text-[#661275]">/events/{frm.slug}</code>
                          {frm.event_date ? ` • ${frm.event_date}` : ''}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleToggleFormOpen(frm)}
                        className={`px-2.5 py-1 rounded-lg font-bold text-[10px] uppercase ${
                          frm.is_open
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-gray-200 text-gray-600'
                        }`}
                      >
                        {frm.is_open ? 'Open (Click to Close)' : 'Closed (Click to Open)'}
                      </button>
                    </div>
                    {frm.description && <p className="text-gray-600">{frm.description}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: SUBMITTED FORMS VIEWER */}
      {activeTab === 'SUBMISSIONS' && (
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#661275]">Submitted Event Forms</h2>
              <p className="text-xs text-gray-400">
                View every respondent entry directly in the browser ({filteredSubmissions.length} shown).
              </p>
            </div>

            <select
              value={selectedFormFilter}
              onChange={(e) => setSelectedFormFilter(e.target.value)}
              className="px-3.5 py-2 rounded-xl border border-gray-200 text-xs bg-white font-semibold text-gray-700"
            >
              <option value="ALL">All Event Forms</option>
              {forms.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.title}
                </option>
              ))}
            </select>
          </div>

          {filteredSubmissions.length === 0 ? (
            <p className="text-xs text-gray-400 py-8 text-center">No submissions found for this filter.</p>
          ) : (
            <div className="space-y-3">
              {filteredSubmissions.map((sub) => {
                const frm = formMap.get(sub.form_id);
                const entries = Object.entries(sub.answers || {});
                return (
                  <div
                    key={sub.id}
                    className="p-4 rounded-2xl bg-slate-50 border border-gray-100 space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#661275]">
                        {frm?.title || 'Event Form'}
                      </span>
                      <span className="text-[11px] text-gray-400">
                        {new Date(sub.submitted_at).toLocaleString()}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 pt-1">
                      {entries.map(([key, val]) => (
                        <div key={key} className="bg-white p-2.5 rounded-xl border border-gray-100">
                          <div className="text-[10px] font-bold uppercase text-gray-400">{key}</div>
                          <div className="text-gray-800 font-semibold break-words">
                            {String(val ?? '—')}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}