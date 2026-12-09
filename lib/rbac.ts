export type UserRole =
  | 'SUPER_ADMIN'
  | 'IT_ADMIN'
  | 'IT_TEAM'
  | 'TUTOR'
  | 'EXAM_OFFICER'
  | 'TREASURER'
  | 'MEDIA_TEAM'
  | 'MEDIA'
  | 'EVENT_COORDINATOR'
  | 'SECRETARY'
  | 'STUDENT';

export const ROLE_HOME_MAP: Record<UserRole, string> = {
  SUPER_ADMIN: '/admin/dashboard',
  IT_ADMIN: '/admin/it',
  IT_TEAM: '/admin/it',
  TUTOR: '/admin/tutors',
  EXAM_OFFICER: '/admin/exams',
  TREASURER: '/admin/finance',
  MEDIA_TEAM: '/admin/media',
  MEDIA: '/admin/media',
  EVENT_COORDINATOR: '/admin/events',
  SECRETARY: '/admin/secretary',
  STUDENT: '/portal',
};

export const ROUTE_PERMISSIONS: Record<string, UserRole[]> = {
  '/portal': ['STUDENT', 'IT_TEAM', 'IT_ADMIN', 'SUPER_ADMIN'],
  '/admin/it': ['IT_TEAM', 'IT_ADMIN', 'SUPER_ADMIN'],
  '/admin/tutors': ['TUTOR', 'IT_TEAM', 'IT_ADMIN', 'SUPER_ADMIN'],
  '/admin/exams': ['EXAM_OFFICER', 'IT_TEAM', 'IT_ADMIN', 'SUPER_ADMIN'],
  '/admin/finance': ['TREASURER', 'IT_TEAM', 'IT_ADMIN', 'SUPER_ADMIN'],
  '/admin/media': ['MEDIA_TEAM', 'MEDIA', 'IT_TEAM', 'IT_ADMIN', 'SUPER_ADMIN'],
  '/admin/events': ['EVENT_COORDINATOR', 'IT_TEAM', 'IT_ADMIN', 'SUPER_ADMIN'],
  '/admin/secretary': ['SECRETARY', 'IT_TEAM', 'IT_ADMIN', 'SUPER_ADMIN'],
  '/admin/dashboard': [
    'SUPER_ADMIN',
    'IT_ADMIN',
    'IT_TEAM',
    'TUTOR',
    'EXAM_OFFICER',
    'TREASURER',
    'MEDIA_TEAM',
    'MEDIA',
    'EVENT_COORDINATOR',
    'SECRETARY',
  ],
};

export function canAccessRoute(path: string, userRoles: UserRole[]): boolean {
  // Super roles bypass specific path checks
  if (
    userRoles.includes('IT_TEAM') ||
    userRoles.includes('IT_ADMIN') ||
    userRoles.includes('SUPER_ADMIN')
  ) {
    return true;
  }

  const matchedRoute = Object.keys(ROUTE_PERMISSIONS).find((route) =>
    path.startsWith(route)
  );

  if (!matchedRoute) return true;

  const allowedRoles = ROUTE_PERMISSIONS[matchedRoute];
  return userRoles.some((role) => allowedRoles.includes(role));
}