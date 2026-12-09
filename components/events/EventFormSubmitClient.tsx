'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { EventFormRecord } from '@/components/admin/TutorStudioClient';

export default function EventFormSubmitClient({ form }: { form: EventFormRecord }) {
  const supabase = createClient();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!form.is_open) {
    return (
      <div className="p-6 rounded-2xl bg-slate-100 text-xs font-semibold text-gray-600">
        Submissions for this event form are currently closed.
      </div>
    );
  }

  if (done) {
    return (
      <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 space-y-2">
        <div className="text-sm font-bold">Response Submitted!</div>
        <p>Your submission has been recorded for {form.title}.</p>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);

    const { error } = await supabase.from('event_submissions').insert({
      form_id: form.id,
      answers,
    });

    setSubmitting(false);
    if (error) {
      setErrorMsg(error.message);
    } else {
      setDone(true);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800">
          {errorMsg}
        </div>
      )}

      {(form.fields || []).map((field) => (
        <div key={field.name}>
          <label className="block text-xs font-bold text-gray-700 mb-1">
            {field.label} {field.required && <span className="text-rose-600">*</span>}
          </label>

          {field.type === 'textarea' ? (
            <textarea
              rows={3}
              required={field.required}
              value={answers[field.name] || ''}
              onChange={(e) => setAnswers((p) => ({ ...p, [field.name]: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs"
            />
          ) : field.type === 'select' ? (
            <select
              required={field.required}
              value={answers[field.name] || ''}
              onChange={(e) => setAnswers((p) => ({ ...p, [field.name]: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs bg-white"
            >
              <option value="">Select an option...</option>
              {(field.options || []).map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          ) : (
            <input
              type={field.type}
              required={field.required}
              value={answers[field.name] || ''}
              onChange={(e) => setAnswers((p) => ({ ...p, [field.name]: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs"
            />
          )}
        </div>
      ))}

      <button
        type="submit"
        disabled={submitting}
        className="w-full bg-[#661275] hover:bg-[#520e5e] text-white font-bold text-xs py-3 px-4 rounded-xl transition disabled:opacity-50"
      >
        {submitting ? 'Submitting...' : 'Submit Form'}
      </button>
    </form>
  );
}