/**
 * Single WhatsApp entry point for the whole public website.
 *
 * Every contact or enquiry action on the site resolves to this module, so the
 * business number is defined once and all pre-filled messages are encoded here
 * rather than being typed inline in components.
 *
 * The number is the one already published on the site (`directMobileRaw` in
 * `src/data/content.ts`, `primaryPhoneRaw` in `src/data/firmData.ts` and the
 * `tel:` links in the header/footer): +91 88828 60226.
 */
import { COMPANY_CONTENT } from '../data/content';

/** Digits only, exactly as required by https://wa.me/<number>. */
export const WHATSAPP_NUMBER = COMPANY_CONTENT.brand.directMobileRaw.replace(/\D/g, '');

export const WHATSAPP_DISPLAY = COMPANY_CONTENT.brand.primaryPhone;

/**
 * Opening lines, grouped by what the visitor was looking at when they tapped.
 * Keep these short — WhatsApp truncates very long pre-filled text behind a
 * "read more" affordance on some clients.
 */
export const WHATSAPP_MESSAGES = {
  general:
    'Hello Jha Accounting Solutions, I would like to know more about your services.',
  consultation:
    'Hello Jha Accounting Solutions, I would like to discuss my accounting and tax requirements. Please let me know how we can proceed.',
  gst: 'Hello, I am interested in your GST services. Please share the details.',
  incomeTax: 'Hello, I need assistance with Income Tax services.',
  tds: 'Hello, I need assistance with TDS/TCS return filing. Please share the details.',
  bookkeeping:
    'Hello, I am interested in your bookkeeping and accounting services. Please share the details.',
  startup:
    'Hello, I would like assistance with business registration and compliance setup.',
  packages:
    'Hello, I would like to know more about your compliance plans. Please share the details.',
  documents:
    'Hello, I would like help with the document checklist for my registration or filing.',
  deadlines:
    'Hello, I would like help with an upcoming statutory filing deadline.',
  estimate:
    'Hello, I would like help with the GST shown in your online calculator. Please share the details.',
  bulk:
    'Hello Jha Accounting Solutions, I would like to discuss accounting or tax services for multiple clients. Please let me know the next steps.',
  portal: 'Hello, I need help accessing the client portal.'
} as const;

export type WhatsAppIntent = keyof typeof WHATSAPP_MESSAGES;

/**
 * Builds a wa.me link with an URL-encoded, pre-filled message.
 * `override` is used for context-specific lines (a named service, a package
 * price, a due date), with the shared defaults used for everything else.
 */
export function whatsappLink(intent: WhatsAppIntent = 'general', override?: string): string {
  const message = override ?? WHATSAPP_MESSAGES[intent];
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

/** The default general-purpose link, used for the floating button and dock. */
export const WHATSAPP_LINK = whatsappLink('general');

/**
 * Maps a service or package name from the services data layer onto the right
 * opening line, so a card for GST starts a GST conversation and a package card
 * mentions the package.
 */
export function whatsappLinkForService(service?: string): string {
  if (!service) return whatsappLink('consultation');
  const name = service.toLowerCase();

  if (name.includes('package') || (name.includes('compliance') && name.includes('tax'))) {
    return whatsappLink('packages', `Hello, I am interested in your ${service}. Please share the details.`);
  }
  if (
    name.includes('startup') ||
    name.includes('start your business') ||
    name.includes('registration')
  ) {
    return whatsappLink('startup', `Hello, I would like assistance with ${service}.`);
  }
  if (name.includes('gst') || name.includes('gstr')) {
    return whatsappLink('gst', `Hello, I am interested in your ${service}. Please share the details.`);
  }
  if (name.includes('income tax') || name.includes('itr') || name.includes('tax')) {
    return whatsappLink('incomeTax', `Hello, I need assistance with ${service}.`);
  }
  if (name.includes('tds') || name.includes('tcs')) {
    return whatsappLink('tds', `Hello, I need assistance with ${service}. Please share the details.`);
  }
  if (name.includes('bookkeeping') || name.includes('accounting')) {
    return whatsappLink('bookkeeping', `Hello, I am interested in your ${service}. Please share the details.`);
  }
  return whatsappLink('general', `Hello, I would like to know more about ${service}.`);
}

/** Shared CTA copy, so every WhatsApp action reads the same way. */
export const WHATSAPP_CTA = {
  primary: 'Connect on WhatsApp',
  discuss: 'Discuss your requirements',
  assistance: 'Get assistance on WhatsApp',
  start: 'Start a WhatsApp conversation',
  contact: 'Contact us on WhatsApp'
} as const;
