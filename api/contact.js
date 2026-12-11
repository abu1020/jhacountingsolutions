/**
 * Retired enquiry endpoint.
 *
 * The website no longer has a contact form: every contact action opens a
 * WhatsApp conversation on the official practice number. This endpoint is kept
 * only so older clients and cached integrations receive an explicit, honest
 * answer instead of a false success — it never persists or delivers anything.
 */

const WINDOW_MS = 60_000;
const MAX_REQUESTS = 20;
const MAX_TRACKED_IPS = 5_000;
const rateStore = new Map();

function getClientIp(req) {
  const forwarded = req.headers?.['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim().slice(0, 120) || 'unknown';
  }
  return (req.socket?.remoteAddress || 'unknown').slice(0, 120);
}

function isRateLimited(req) {
  const now = Date.now();
  const ip = getClientIp(req);
  let bucket = rateStore.get(ip);
  if (!bucket || now > bucket.resetAt) {
    if (rateStore.size >= MAX_TRACKED_IPS) {
      for (const [key, entry] of rateStore) {
        if (now > entry.resetAt) rateStore.delete(key);
        if (rateStore.size < MAX_TRACKED_IPS * 0.85) break;
      }
      if (rateStore.size >= MAX_TRACKED_IPS) {
        const oldest = rateStore.keys().next().value;
        if (oldest) rateStore.delete(oldest);
      }
    }
    bucket = { count: 1, resetAt: now + WINDOW_MS };
    rateStore.set(ip, bucket);
    return { limited: false, retryAfter: 0 };
  }
  bucket.count += 1;
  if (bucket.count > MAX_REQUESTS) {
    return { limited: true, retryAfter: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)) };
  }
  return { limited: false, retryAfter: 0 };
}

function setSecurityHeaders(res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
}

export default function handler(req, res) {
  setSecurityHeaders(res);

  const rate = isRateLimited(req);
  if (rate.limited) {
    res.setHeader('Retry-After', String(rate.retryAfter));
    return res.status(429).json({
      success: false,
      message: 'Too many requests. Please wait a moment and try again.'
    });
  }

  if (req.method === 'POST' || req.method === 'PUT' || req.method === 'PATCH') {
    const contentLength = Number(req.headers?.['content-length'] || 0);
    if (Number.isFinite(contentLength) && contentLength > 10_240) {
      return res.status(413).json({ success: false, message: 'Payload too large.' });
    }
    return res.status(410).json({
      success: false,
      message:
        'The website enquiry form has been retired. Please contact Jha Accounting Solutions on WhatsApp at +91 88828 60226.'
    });
  }
  if (req.method === 'OPTIONS') {
    res.setHeader('Allow', 'GET, OPTIONS');
    return res.status(204).end();
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, OPTIONS');
    return res.status(405).json({ success: false, message: 'Method not allowed.' });
  }
  return res.status(200).json({
    success: false,
    retired: true,
    message:
      'This endpoint no longer accepts inquiries. Please contact Jha Accounting Solutions on WhatsApp at +91 88828 60226.'
  });
}
