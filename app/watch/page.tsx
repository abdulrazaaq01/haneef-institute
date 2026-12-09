import { createClient } from '@/lib/supabase/server';
import WatchClient, { Video } from './WatchClient';

export const revalidate = 0; // Disable static caching if you want instant video updates

export default async function WatchPage() {
  const supabase = await createClient();

  const { data: videos } = await supabase
    .from('videos')
    .select('*')
    .order('created_at', { ascending: false });

  return <WatchClient initialVideos={(videos as Video[]) || []} />;
}