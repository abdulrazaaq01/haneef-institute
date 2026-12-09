import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { canAccessRoute, ROLE_HOME_MAP, UserRole } from '@/lib/rbac';

async function resolveUserRoles(
  supabase: ReturnType<typeof createServerClient>,
  user: { id: string; user_metadata?: Record<string, any> }
): Promise<UserRole[]> {
  const { data: roleRows, error } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', user.id);

  if (!error && roleRows && roleRows.length > 0) {
    return roleRows.map((r) => r.role as UserRole);
  }

  // Fallback to user_metadata if user_roles has no rows yet
  if (Array.isArray(user.user_metadata?.roles) && user.user_metadata.roles.length > 0) {
    return user.user_metadata.roles as UserRole[];
  }
  if (user.user_metadata?.role) {
    return [user.user_metadata.role as UserRole];
  }

  return ['STUDENT'];
}

function redirectToHome(request: NextRequest, userRoles: UserRole[]) {
  const priorityOrder: UserRole[] = [
    'IT_TEAM',
    'SECRETARY',
    'EXAM_OFFICER',
    'TUTOR',
    'TREASURER',
    'MEDIA_TEAM',
    'EVENT_COORDINATOR',
    'STUDENT',
  ];

  const primaryRole =
    priorityOrder.find((r) => userRoles.includes(r)) || userRoles[0] || 'STUDENT';

  const homeRoute = ROLE_HOME_MAP[primaryRole] || '/portal';

  // Prevent self-redirect loops
  if (request.nextUrl.pathname === homeRoute) {
    return NextResponse.next();
  }

  const url = request.nextUrl.clone();
  url.pathname = homeRoute;
  return NextResponse.redirect(url);
}

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;

  if (pathname.startsWith('/auth/callback')) {
    return response;
  }

  // 1. Unauthenticated users trying to access protected routes
  if (
    !user &&
    (pathname.startsWith('/portal') ||
      pathname.startsWith('/admin') ||
      pathname.startsWith('/dashboard'))
  ) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    url.searchParams.set('redirectTo', pathname);
    return NextResponse.redirect(url);
  }

  // 2. Logged-in user visiting auth pages -> send to their role home
  if (
    user &&
    (pathname === '/login' ||
      pathname === '/signup' ||
      pathname === '/forgot-password')
  ) {
    const userRoles = await resolveUserRoles(supabase, user);
    return redirectToHome(request, userRoles);
  }

  // 3. Authenticated access check on /portal and /admin
  if (user && (pathname.startsWith('/portal') || pathname.startsWith('/admin'))) {
    const userRoles = await resolveUserRoles(supabase, user);
    const isAllowed = canAccessRoute(pathname, userRoles);

    if (!isAllowed) {
      return redirectToHome(request, userRoles);
    }
  }

  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};