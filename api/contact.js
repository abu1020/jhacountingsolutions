/**
 * Retired enquiry endpoint.
 *
 * The website no longer has a contact form: every contact action opens a
 * WhatsApp conversation on the official practice number. This endpoint is kept
 * only so older clients and cached integrations receive an explicit, honest
 * answer instead of a false success — it never persists or delivers anything.
 */
export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'POST' || req.method === 'PUT' || req.method === 'PATCH') {
    return res.status(410).json({
      success: false,
      message:
        'The website enquiry form has been retired. Please contact Jha Accounting Solutions on WhatsApp at +91 88828 60226.'
    });
  }
  if (req.method !== 'GET' && req.method !== 'OPTIONS') {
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
