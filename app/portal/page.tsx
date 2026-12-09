import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

export default async function PortalRedirectPage() {
  const supabase = await createClient();

  // 1. Verify User Session
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return redirect('/login?message=Please+log+in+to+access+the+portal.');
  }

  // 2. Check assigned staff or special roles
  const { data: roles } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', user.id);

  const userRoles = roles?.map((r) => r.role) || [];

  // 3. Role-Based Routing (Matching your Admin Sidebar)
  if (userRoles.includes('SUPER_ADMIN') || userRoles.includes('IT_ADMIN') || userRoles.includes('IT_TEAM')) {
    return redirect('/admin/it');
  }
  if (userRoles.includes('SECRETARY')) {
    return redirect('/admin/secretary');
  }
  if (userRoles.includes('EXAMS_OFFICER')) {
    return redirect('/admin/exams');
  }
  if (userRoles.includes('TUTOR')) {
    return redirect('/admin/tutors');
  }
  if (userRoles.includes('TREASURER')) {
    return redirect('/admin/finance');
  }
  if (userRoles.includes('MEDIA')) {
    return redirect('/admin/media');
  }

  // 4. For Students: Check their registered / active courses
  const { data: enrollments } = await supabase
    .from('enrollments')
    .select('course_id')
    .eq('user_id', user.id)
    .eq('status', 'ACTIVE')
    .limit(1);

  if (enrollments && enrollments.length > 0) {
    return redirect(`/portal/courses/${enrollments[0].course_id}`);
  }

  // Fallback: If no active enrollment found, redirect them to browse available courses
  return redirect('/courses');
}