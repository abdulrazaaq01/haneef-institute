import { createClient } from '@/lib/supabase/server';
import EventsRegistrationClient, {
  type PublicEventItem,
} from '@/components/events/EventsRegistrationClient';

const FALLBACK_EVENTS: PublicEventItem[] = [
  {
    id: 'ev-1',
    title: "Haneef Annual Qur'an Convention 2027",
    date: 'August 15, 2027',
    time: '10:00 AM WAT',
    location: 'Virtual Online & Haneef Central Masjed, Ilorin, Nigeria',
    price: 0,
    maxTickets: 2,
    description:
      'A comprehensive gathering of scholars and students to explore the depths and beauty of the Quran.',
  },
  {
    id: 'ev-2',
    title: 'Haneef General Islamic Convention, 2027',
    date: 'November 2, 2027',
    time: '10:00 AM WAT',
    location: 'Haneef Central Masjed, Ilorin, Nigeria',
    price: 5000,
    maxTickets: 5,
    description:
      'The theme of this year\'s convention is "Reviving the Sunnah in Contemporary Times" and will feature lectures, workshops, and interactive sessions with renowned scholars.',
  },
  {
    id: 'ev-3',
    title: 'Marriage in Islam Live Workshop',
    date: 'August 28, 2027',
    time: '4:00 PM WAT',
    location: 'Online Stream (Zoom / Portal)',
    price: 0,
    maxTickets: 1,
    description:
      'An interactive workshop on Islamic marriage principles, rights, and responsibilities for couples and individuals',
  },
  {
    id: 'ev-4',
    title: 'Haneef Tech & Innovation Workshop 2027',
    date: 'September 10, 2027',
    time: '9:00 AM WAT',
    location: 'Haneef Institute Centre, Ilorin, Nigeria',
    price: 2500,
    maxTickets: 5,
    description:
      'A workshop on the latest technological advancements and their applications in the Islamic context.',
  },
];

export default async function EventsPage() {
  const supabase = await createClient();

  const { data: dbEvents } = await supabase
    .from('events')
    .select('*')
    .eq('is_published', true)
    .order('created_at', { ascending: false });

  const eventsToDisplay: PublicEventItem[] =
    dbEvents && dbEvents.length > 0
      ? dbEvents.map((row: any) => ({
          id: row.id,
          title: row.title,
          date: row.event_date || row.date || 'TBA',
          time: row.event_time || '10:00 AM WAT',
          location: row.location || 'Online / Ilorin',
          price: Number(row.price || 0),
          maxTickets: Math.max(1, Number(row.max_tickets || 5)),
          description: row.description || '',
        }))
      : FALLBACK_EVENTS;

  return <EventsRegistrationClient events={eventsToDisplay} />;
}