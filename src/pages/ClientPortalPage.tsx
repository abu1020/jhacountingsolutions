import React, { lazy, Suspense, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { isAuthorizedAdmin } from '../types/admin';
import { ClientPortalGate, PortalAccessNotice } from '../components/portal/ClientPortalGate';
import { BrandedAuthLoader } from '../components/BrandedAuthLoader';
import { CLIENT_PORTAL_HOST, CLIENT_PORTAL_URL } from '../config/portal';
import { resolvePortalRoute, type PortalRoute } from '../lib/portalRoutes';

import { ClientDashboardPage } from './ClientDashboardPage';
import { SetupPage } from './SetupPage';

/**
 * One canonical in-app client portal.
 *
 * Route map (all served by the same SPA shell, so a hard refresh works):
 *   /client-portal            → dashboard (the workspace)
 *   /client-portal/dashboard  → dashboard
 *   /dashboard, /dashboard/*  → dashboard (legacy deep links)
 *   /client-portal/setup      → account onboarding form
 *   /setup, /setup/*          → onboarding form (legacy deep links)
 *
 * Sign-in is Firebase Email/Password — the only provider this project has ever
 * used. Access control is unchanged: an email-verified administrator reaches
 * the admin workspace, a client account reaches its own dashboard, and an
 * anonymous visitor only ever sees the sign-in gate. No credential is embedded
 * here and `firestore.rules` is untouched.
 */

/** The admin workspace is admin-only code, so it stays in its own lazy chunk. */
const AdminPortalModal = lazy(() =>
  import('../components/AdminPortalModal').then(m => ({ default: m.AdminPortalModal }))
);

/**
 * SPA navigation inside the portal. Uses the History API so the browser's
 * back/forward buttons and a hard refresh both land on a real route, then
 * notifies the page so it re-renders without a document reload.
 */
function navigate(path: string) {
  if (typeof window === 'undefined') return;
  if (window.location.pathname !== path) {
    window.history.pushState(null, '', path);
  }
  window.dispatchEvent(new Event('jas:portal-route'));
}

interface ClientPortalPageProps {
  /** Leave the portal and land on the public site. */
  onLeave: () => void;
}

export const ClientPortalPage: React.FC<ClientPortalPageProps> = ({ onLeave }) => {
  const { user, loading, userProfile, refreshUserProfile, signOut } = useAuth();
  const [route, setRoute] = useState<PortalRoute>(
    () => resolvePortalRoute(typeof window === 'undefined' ? '' : window.location.pathname) ?? 'dashboard'
  );

  // Back/forward leaves the portal like any other page: if the browser has
  // moved to a non-portal URL, the app-level router owns the view from here.
  // An administrator whose Firestore session is refused by `isAdmin()` (an
  // unverified address, for example) gets an explanatory panel, not a blank
  // workspace or an endless spinner.
  const adminButUnverified = Boolean(user && isAuthorizedAdmin(user.email) && !user.emailVerified);

  // Back/forward and in-app navigation re-evaluate the route without a reload.
  useEffect(() => {
    const sync = () => {
      const next = resolvePortalRoute(window.location.pathname);
      if (next) setRoute(next);
    };
    window.addEventListener('popstate', sync);
    window.addEventListener('jas:portal-route', sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener('jas:portal-route', sync);
    };
  }, []);

  // Load the profile document once per session so the dashboard can show the
  // real plan/company instead of placeholders. The rules only allow the owner
  // (or an admin) to read it, so this never exposes another client's record.
  useEffect(() => {
    if (!user || userProfile) return;
    if (isAuthorizedAdmin(user.email)) return;
    void refreshUserProfile();
  }, [user, userProfile, refreshUserProfile]);

  if (loading) return <BrandedAuthLoader />;

  return (
    <ClientPortalGate onLeave={onLeave}>
      {adminButUnverified ? (
        <PortalAccessNotice
          onSignOut={() => { void signOut(); }}
          onLeave={onLeave}
        />
      ) : isAuthorizedAdmin(user?.email) ? (
        <Suspense fallback={<BrandedAuthLoader />}>
          <AdminPortalModal isOpen workspace="admin" onClose={onLeave} />
        </Suspense>
      ) : route === 'setup' ? (
        <SetupPage
          onComplete={() => navigate('/client-portal')}
          onLeave={onLeave}
        />
      ) : (
        <ClientDashboardPage onLeave={onLeave} />
      )}
    </ClientPortalGate>
  );
};

/**
 * Secondary entry to the practice's separate, externally hosted software portal.
 * It runs on its own deployment and sign-in, so it is offered as a labelled
 * link rather than an automatic redirect away from this site.
 */
export const ExternalPortalNote: React.FC = () => (
  <p className="jas-portal-external">
    Already issued an account on the practice&rsquo;s separate software portal?{' '}
    <a href={CLIENT_PORTAL_URL} target="_blank" rel="noopener noreferrer">
      Open {CLIENT_PORTAL_HOST}
    </a>
  </p>
);
