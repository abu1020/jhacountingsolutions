/** Public entry point for the dedicated external client portal software. */
export const CLIENT_PORTAL_URL = 'https://jhacountingsolution.vercel.app';
export const CLIENT_PORTAL_HOST = CLIENT_PORTAL_URL.replace(/^https?:\/\//, '');

export const CLIENT_PORTAL_HIGHLIGHTS = [
  {
    title: 'GST & ITR Filing Tracker',
    detail: 'Follow active returns, statutory acknowledgements, and filing timelines.'
  },
  {
    title: 'Statements & Document Vault',
    detail: 'Access ledgers, computation summaries, and compliance copies.'
  },
  {
    title: 'Direct Engagement Desk',
    detail: 'Coordinate directly with your dedicated accounting team.'
  }
] as const;

/**
 * The in-repo portal (/client-portal) is same-origin, so it needs no
 * pre-warming. This helper is retained only for the labelled link to the
 * practice's separate external software portal, which is no longer opened
 * automatically.
 */
let portalWarmed = false;

export function warmUpClientPortal(targetUrl: string = CLIENT_PORTAL_URL): void {
  if (portalWarmed || typeof document === 'undefined') return;
  try {
    const origin = new URL(targetUrl).origin;
    const head = document.head;
    if (!head) return;

    if (!head.querySelector(`link[rel="dns-prefetch"][href="${origin}"]`)) {
      const dns = document.createElement('link');
      dns.rel = 'dns-prefetch';
      dns.href = origin;
      head.appendChild(dns);
    }

    portalWarmed = true;
  } catch {
    // Ignore invalid URLs safely
  }
}
