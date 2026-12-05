import React, { useEffect, useState } from 'react';
import { ArrowLeft, KeyRound, Lock, ShieldCheck, ShieldAlert, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { BrandedAuthLoader } from '../BrandedAuthLoader';

/**
 * Auth gate for the in-repo client portal (/client-portal).
 *
 * Access model — unchanged from the data layer, deliberately re-stated here so
 * the portal can never show a surface the security rules would refuse:
 *
 *   • firestore.rules `isOwner(userId)` lets a signed-in user read only their
 *     own `users/{uid}` document, and `isAdmin()` additionally requires a
 *     verified email on the bootstrapped admin allow-list.
 *   • Firebase Auth is sign-in only: there is no self-registration and no
 *     third-party provider, so account provisioning stays with the practice.
 *
 * Consequently this portal accepts any signed-in client account (each one sees
 * only its own records) and hands a signed-in, email-verified administrator to
 * the admin workspace instead — the verified requirement comes straight from
 * `isAdmin()` rather than being invented here.
 *
 * Nothing in this file weakens authentication: no credentials are embedded, no
 * rule is relaxed, and an unauthenticated visitor only ever sees the gate.
 */

interface ClientPortalGateProps {
  /** Rendered for any signed-in account. The caller owns admin/client routing. */
  children: React.ReactNode;
  /** Leaves the portal and returns to the public site. */
  onLeave: () => void;
}

export const ClientPortalGate: React.FC<ClientPortalGateProps> = ({ children, onLeave }) => {
  const { user, loading, authLoading, authError, clearAuthError, signInWithEmail, signOut } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  // A stale error from another surface must not follow the visitor into the gate.
  useEffect(() => {
    clearAuthError();
    return () => clearAuthError();
  }, [clearAuthError]);

  // Reset the form once an account is signed in (e.g. after session expiry).
  useEffect(() => {
    if (user) {
      setPassword('');
      setLocalError('');
      setSubmitted(false);
    }
  }, [user]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (authLoading) return;

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setLocalError('Enter the email address and password issued to you by the practice.');
      return;
    }

    setLocalError('');
    setSubmitted(true);
    try {
      await signInWithEmail(trimmedEmail, password);
    } catch {
      // The provider has already mapped the Firebase code to readable copy in
      // `authError`; the form simply stays mounted with the fields intact.
    }
  };

  if (loading) {
    return <BrandedAuthLoader />;
  }

  if (user) {
    return <>{children}</>;
  }

  const message = localError || authError;

  return (
    <div className="jas-portal-gate">
      <div className="jas-portal-gate-card">
        <button type="button" className="jas-portal-gate-back" onClick={onLeave}>
          <ArrowLeft size={15} aria-hidden="true" />
          <span>Back to website</span>
        </button>

        <div className="jas-portal-gate-brand">
          <span className="jas-portal-brand-mark" aria-hidden="true">
            J<span>.</span>
          </span>
          <span>
            JHA <small>ACCOUNTING SOLUTIONS</small>
          </span>
        </div>

        <p className="jas-portal-eyebrow">DEDICATED CLIENT WORKSPACE</p>
        <h1 className="jas-portal-gate-title">
          Sign in to your
          <br />
          <em>workspace.</em>
        </h1>
        <p className="jas-portal-gate-lede">
          Accounts are issued by the practice. Sign in with the email address and password you were
          given to reach your compliance details.
        </p>

        <form className="jas-portal-gate-form" onSubmit={handleSubmit} noValidate>
          <label htmlFor="portal-email">Email address</label>
          <input
            id="portal-email"
            name="email"
            type="email"
            autoComplete="username"
            inputMode="email"
            autoCapitalize="none"
            spellCheck={false}
            value={email}
            onChange={event => setEmail(event.target.value)}
            placeholder="you@business.com"
            aria-invalid={Boolean(message)}
          />

          <label htmlFor="portal-password">Password</label>
          <div className="jas-portal-gate-password">
            <input
              id="portal-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={event => setPassword(event.target.value)}
              placeholder="Your password"
              aria-invalid={Boolean(message)}
            />
            <button
              type="button"
              onClick={() => setShowPassword(value => !value)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>

          {message && (
            <p className="jas-portal-gate-error" role="alert">
              <ShieldAlert size={15} aria-hidden="true" />
              <span>{message}</span>
            </p>
          )}

          <button type="submit" className="jas-portal-primary" disabled={authLoading}>
            <Lock size={16} aria-hidden="true" />
            <span>{authLoading ? 'Signing in…' : 'Sign in'}</span>
          </button>

          {submitted && authLoading && (
            <p className="jas-portal-gate-hint" role="status">
              Checking your account…
            </p>
          )}
        </form>

        <p className="jas-portal-gate-note">
          <ShieldCheck size={14} aria-hidden="true" />
          <span>
            No registration on this page. Need access or a password reset? Message the practice desk
            on WhatsApp and the team will issue credentials.
          </span>
        </p>

        <p className="jas-portal-gate-foot">
          <KeyRound size={13} aria-hidden="true" />
          <span>Administrators sign in here too; the admin workspace requires a verified address.</span>
        </p>
      </div>
    </div>
  );
};

/**
 * Small surface rendered when a signed-in account was issued a session the
 * rules will refuse (e.g. an unverified administrator). Keeps the visitor in
 * control instead of showing an empty workspace.
 */
export const PortalAccessNotice: React.FC<{ onSignOut: () => void; onLeave: () => void }> = ({
  onSignOut,
  onLeave
}) => (
  <div className="jas-portal-gate">
    <div className="jas-portal-gate-card">
      <p className="jas-portal-eyebrow">SESSION NOT PERMITTED</p>
      <h1 className="jas-portal-gate-title">
        This account cannot
        <br />
        <em>open the workspace.</em>
      </h1>
      <p className="jas-portal-gate-lede">
        You are signed in, but this account is not permitted to read practice records. Sign out and
        use the address issued to you, or contact the practice desk.
      </p>
      <div className="jas-portal-actions">
        <button type="button" className="jas-portal-primary" onClick={onSignOut}>
          <LogOut size={16} aria-hidden="true" />
          <span>Sign out</span>
        </button>
        <button type="button" className="jas-portal-cancel" onClick={onLeave}>
          Back to website
        </button>
      </div>
    </div>
  </div>
);
