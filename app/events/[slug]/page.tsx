import { createClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import EventFormSubmitClient from '@/components/events/EventFormSubmitClient';

export default async function PublicEventFormPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: form } = await supabase
    .from('event_forms')
    .select('*')
    .eq('slug', slug)
    .single();

  if (!form) {
    return notFound();
  }

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="max-w-xl mx-auto bg-white rounded-3xl border border-gray-100 shadow-sm p-6 sm:p-8 space-y-5">
        <div className="border-b border-gray-100 pb-4">
          <span className="text-[11px] font-bold uppercase text-[#d4aa04] block">
            Haneef Institute Event Form
          </span>
          <h1 className="text-2xl font-bold text-[#661275] mt-1">{form.title}</h1>
          {form.event_date && (
            <p className="text-xs font-semibold text-gray-500 mt-1">Date: {form.event_date}</p>
          )}
          {form.description && (
            <p className="text-xs text-gray-600 mt-2">{form.description}</p>
          )}
        </div>

        <EventFormSubmitClient form={form} />
      </div>
    </div>
  );
}