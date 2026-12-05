/**
 * Portal route table.
 *
 * Kept in its own module so the router can resolve portal links statically
 * while the portal page itself (and the Firebase auth surface it pulls in)
 * stays in a lazy chunk that a public visitor never downloads.
 *
 * Every entry is a real URL that Vercel rewrites to the SPA shell, so a direct
 * load, a refresh and a pasted link all work.
 */

export type PortalRoute = 'dashboard' | 'setup';

export function normalisePath(pathname: string): string {
  const path = pathname.toLowerCase().replace(/\/+$/, '');
  return path === '' ? '/' : path;
}

/** Which portal screen a pathname maps to, or null when it is not a portal URL. */
export function resolvePortalRoute(pathname: string): PortalRoute | null {
  const path = normalisePath(pathname);
  if (path === '/client-portal/setup' || path === '/setup' || path.startsWith('/setup/')) return 'setup';
  if (path === '/client-portal' || path === '/client-portal/dashboard') return 'dashboard';
  if (path === '/dashboard' || path.startsWith('/dashboard/')) return 'dashboard';
  return null;
}

/** True when the pathname belongs to the protected portal surface. */
export function isPortalPath(pathname: string): boolean {
  return resolvePortalRoute(pathname) !== null;
}
