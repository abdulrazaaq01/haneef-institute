import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { canAccessRoute, UserRole } from '@/lib/rbac';

export async function requireRolePermission(pathname: string) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login?message=Please+log+in+to+access+this+page.');
  }

  const userRoles: UserRole[] =
    user.user_metadata?.roles ||
    (user.user_metadata?.role ? [user.user_metadata.role] : ['STUDENT']);

  const isAllowed = canAccessRoute(pathname, userRoles);

  if (!isAllowed) {
    redirect('/portal');
  }

  return { user, userRoles };
}