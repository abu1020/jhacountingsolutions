/** Public entry point for the dedicated external client portal software. */
export const CLIENT_PORTAL_URL = 'https://jhacountingsolution.vercel.app';
export const CLIENT_PORTAL_HOST = CLIENT_PORTAL_URL.replace(/^https?:\/\//, '');

const ALLOWED_PORTAL_ORIGINS = new Set<string>([new URL(CLIENT_PORTAL_URL).origin]);

/**
 * Resolves a portal target to a trusted HTTPS URL. Prevents open-redirects by
 * falling back to the configured portal URL for anything off-allowlist.
 */
export function resolvePortalUrl(targetUrl: string = CLIENT_PORTAL_URL): string {
  const raw = typeof targetUrl === 'string' ? targetUrl.trim() : '';
  if (!raw) return CLIENT_PORTAL_URL;
  try {
    const parsed = new URL(raw, CLIENT_PORTAL_URL);
    if (parsed.protocol !== 'https:') return CLIENT_PORTAL_URL;
    if (!ALLOWED_PORTAL_ORIGINS.has(parsed.origin)) return CLIENT_PORTAL_URL;
    // Preserve the canonical configured URL string exactly.
    if (raw === CLIENT_PORTAL_URL || parsed.href === new URL(CLIENT_PORTAL_URL).href) {
      return CLIENT_PORTAL_URL;
    }
    return parsed.toString();
  } catch {
    return CLIENT_PORTAL_URL;
  }
}

export const CLIENT_PORTAL_HIGHLIGHTS = [
  {
    title: 'Compliance & Filing Tracker',
    detail: 'GST, TDS, income-tax and ROC status, with alerts before every due date.'
  },
  {
    title: 'Computations, ARNs & Filings',
    detail: 'Acknowledgement numbers, EVC and DSC records, and downloadable summaries.'
  },
  {
    title: 'Entity Registry',
    detail: 'GSTIN, PAN, jurisdiction and ROC details for each registered entity.'
  }
] as const;

let portalWarmed = false;

/**
 * Idempotently pre-warms DNS and TLS connections to the external client portal
 * on hover/focus/open so the handoff feels immediate even under peak traffic.
 */
export function warmUpClientPortal(targetUrl: string = CLIENT_PORTAL_URL): void {
  if (portalWarmed || typeof document === 'undefined') return;
  try {
    const safeUrl = resolvePortalUrl(targetUrl);
    const origin = new URL(safeUrl).origin;
    const head = document.head;
    if (!head) return;

    if (!head.querySelector(`link[rel="dns-prefetch"][href="${origin}"]`)) {
      const dns = document.createElement('link');
      dns.rel = 'dns-prefetch';
      dns.href = origin;
      head.appendChild(dns);
    }

    if (!head.querySelector(`link[rel="preconnect"][href="${origin}"]`)) {
      const preconnect = document.createElement('link');
      preconnect.rel = 'preconnect';
      preconnect.href = origin;
      preconnect.crossOrigin = 'anonymous';
      head.appendChild(preconnect);
    }

    portalWarmed = true;
  } catch {
    // Ignore invalid URLs safely
  }
}
