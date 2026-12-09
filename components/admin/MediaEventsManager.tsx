'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';

export interface EventRecord {
  id: string;
  title: string;
  event_date: string;
  event_time: string;
  location: string;
  price: number;
  max_tickets: number;
  description: string;
  is_published?: boolean;
}

const EMPTY_FORM = {
  id: '',
  title: '',
  event_date: '',
  event_time: '10:00 AM WAT',
  location: '',
  price: 0,
  max_tickets: 5,
  description: '',
  is_published: true,
};

export default function MediaEventsManager({
  initialEvents,
}: {
  initialEvents: EventRecord[];
}) {
  const supabase = createClient();
  const router = useRouter();

  const [events, setEvents] = useState<EventRecord[]>(initialEvents);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  const startEdit = (ev: EventRecord) => {
    setEditingId(ev.id);
    setForm({
      id: ev.id,
      title: ev.title,
      event_date: ev.event_date,
      event_time: ev.event_time,
      location: ev.location,
      price: Number(ev.price || 0),
      max_tickets: Number(ev.max_tickets || 1),
      description: ev.description || '',
      is_published: ev.is_published ?? true,
    });
    setFeedback(null);
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const handleSaveEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.event_date.trim() || !form.location.trim()) return;

    setSaving(true);
    setFeedback(null);

    const payload = {
      title: form.title.trim(),
      event_date: form.event_date.trim(),
      event_time: form.event_time.trim() || '10:00 AM WAT',
      location: form.location.trim(),
      price: Math.max(0, Number(form.price) || 0),
      max_tickets: Math.max(1, Number(form.max_tickets) || 1),
      description: form.description.trim(),
      is_published: form.is_published,
    };

    if (editingId) {
      const { data, error } = await supabase
        .from('events')
        .update(payload)
        .eq('id', editingId)
        .select('*')
        .single();

      setSaving(false);
      if (error) {
        setFeedback({ type: 'err', text: error.message });
        return;
      }

      setEvents((prev) => prev.map((item) => (item.id === editingId ? data : item)));
      setFeedback({ type: 'ok', text: 'Event updated live on /events.' });
      resetForm();
      router.refresh();
    } else {
      const { data, error } = await supabase
        .from('events')
        .insert(payload)
        .select('*')
        .single();

      setSaving(false);
      if (error) {
        setFeedback({ type: 'err', text: error.message });
        return;
      }

      setEvents((prev) => [data, ...prev]);
      setFeedback({ type: 'ok', text: 'New event created and published to /events.' });
      resetForm();
      router.refresh();
    }
  };

  const handleTogglePublish = async (ev: EventRecord) => {
    const nextPublished = !(ev.is_published ?? true);
    const { data, error } = await supabase
      .from('events')
      .update({ is_published: nextPublished })
      .eq('id', ev.id)
      .select('*')
      .single();

    if (!error && data) {
      setEvents((prev) => prev.map((item) => (item.id === ev.id ? data : item)));
      router.refresh();
    }
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('events').delete().eq('id', id);
    if (!error) {
      setEvents((prev) => prev.filter((item) => item.id !== id));
      if (editingId === id) resetForm();
      router.refresh();
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-100 pb-4">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#d4aa04] block">
            Front-End Events CMS
          </span>
          <h2 className="text-xl font-bold text-[#661275]">
            Manage Public Events (/events)
          </h2>
          <p className="text-xs text-gray-500">
            Create, edit, publish, or remove events directly from the browser without opening code.
          </p>
        </div>
        {editingId && (
          <button
            type="button"
            onClick={resetForm}
            className="text-xs font-bold text-gray-600 hover:text-[#661275] px-3 py-1.5 rounded-lg border border-gray-200 self-start sm:self-auto"
          >
            Cancel Edit
          </button>
        )}
      </div>

      {feedback && (
        <div
          className={`p-3.5 rounded-xl text-xs font-semibold ${
            feedback.type === 'ok'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-rose-50 text-rose-800 border border-rose-200'
          }`}
        >
          {feedback.text}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Create / Edit Form */}
        <form onSubmit={handleSaveEvent} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
              Event Title
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Ramadan Tafsir Seminar 2027"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#661275]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                Date
              </label>
              <input
                type="text"
                required
                value={form.event_date}
                onChange={(e) => setForm({ ...form, event_date: e.target.value })}
                placeholder="e.g. March 14, 2027"
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#661275]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                Time
              </label>
              <input
                type="text"
                required
                value={form.event_time}
                onChange={(e) => setForm({ ...form, event_time: e.target.value })}
                placeholder="10:00 AM WAT"
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#661275]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
              Location / Venue
            </label>
            <input
              type="text"
              required
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="Haneef Central Masjed, Ilorin / Zoom"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#661275]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                Ticket Price (₦, 0 = Free)
              </label>
              <input
                type="number"
                min={0}
                value={form.price}
                onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#661275]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                Max Tickets / Seats
              </label>
              <input
                type="number"
                min={1}
                value={form.max_tickets}
                onChange={(e) => setForm({ ...form, max_tickets: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#661275]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
              Description
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Event summary, speakers, or registration details..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#661275]"
            />
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.is_published}
              onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
              className="rounded accent-[#661275]"
            />
            <span>Publish immediately on /events</span>
          </label>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-[#661275] hover:bg-[#520e5e] text-white font-bold text-xs py-3 rounded-xl transition disabled:opacity-50"
          >
            {saving
              ? 'Saving...'
              : editingId
              ? 'Update Event'
              : 'Create & Publish Event'}
          </button>
        </form>

        {/* Events List */}
        <div className="lg:col-span-2 space-y-3">
          {events.length === 0 ? (
            <div className="p-8 rounded-2xl border border-dashed border-gray-200 text-center text-xs text-gray-500">
              No custom database events yet. Add one using the form on the left.
            </div>
          ) : (
            events.map((ev) => (
              <div
                key={ev.id}
                className="p-4 rounded-2xl border border-gray-100 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-bold text-[#661275]">{ev.title}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        ev.is_published !== false
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {ev.is_published !== false ? 'Published' : 'Draft'}
                    </span>
                    <span className="text-[11px] font-semibold text-gray-600">
                      {ev.price === 0 ? 'Free' : `₦${Number(ev.price).toLocaleString()}`} • Max{' '}
                      {ev.max_tickets}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-500">
                    {ev.event_date} • {ev.event_time} • {ev.location}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => startEdit(ev)}
                    className="px-3 py-1.5 rounded-lg bg-white border border-gray-200 text-xs font-bold text-[#661275] hover:bg-purple-50"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTogglePublish(ev)}
                    className="px-3 py-1.5 rounded-lg bg-white border border-gray-200 text-xs font-bold text-gray-700 hover:bg-gray-100"
                  >
                    {ev.is_published !== false ? 'Unpublish' : 'Publish'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(ev.id)}
                    className="px-3 py-1.5 rounded-lg bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700 hover:bg-rose-100"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}