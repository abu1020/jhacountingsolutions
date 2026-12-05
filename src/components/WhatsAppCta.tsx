import React from 'react';
import { ArrowUpRight, MessageCircle } from 'lucide-react';
import { trackClickWhatsApp } from '../lib/analytics';
import {
  WHATSAPP_CTA,
  whatsappLink,
  whatsappLinkForService,
  type WhatsAppIntent
} from '../lib/whatsapp';

type Variant = 'primary' | 'dark' | 'outline' | 'light' | 'plain';

interface BaseProps {
  /** Service or package name; drives the pre-filled message. */
  service?: string;
  /** Explicit intent, used when there is no service name. */
  intent?: WhatsAppIntent;
  /** Fully custom pre-filled message (plain text, encoded here). */
  message?: string;
  /** Visible label. */
  label?: string;
  /** Where the tap happened, for analytics. */
  source?: string;
  className?: string;
  variant?: Variant;
  /** Optional trailing arrow for panel/card actions. */
  withArrow?: boolean;
  /** Runs before the new tab opens — used to close the mobile nav sheet. */
  onClick?: () => void;
}

const VARIANT_CLASS: Record<Variant, string> = {
  primary: 'jas-button jas-button-teal',
  dark: 'jas-button jas-button-dark',
  outline: 'jas-button jas-button-outline',
  light: 'jas-button jas-button-light',
  plain: 'jas-wa-plain'
};

function buildHref({ service, intent, message }: BaseProps): string {
  if (message) return whatsappLink(intent ?? 'general', message);
  if (service) return whatsappLinkForService(service);
  return whatsappLink(intent ?? 'general');
}

/**
 * The single button used for every public contact/enquiry action.
 *
 * It renders a real anchor to https://wa.me/<official number> with an encoded,
 * pre-filled message, so it works without JavaScript, opens the installed app
 * on phones and WhatsApp Web on desktop. No form ever posts from the site.
 */
export const WhatsAppButton: React.FC<BaseProps & { children?: React.ReactNode }> = props => {
  const {
    service, intent, message, label, source, className = '', variant = 'primary', withArrow,
    onClick
  } = props;
  const text = props.children ?? label ?? WHATSAPP_CTA.primary;

  return (
    <a
      href={buildHref(props)}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => {
        trackClickWhatsApp(source ?? service ?? intent ?? 'WhatsApp CTA');
        onClick?.();
      }}
      className={`${VARIANT_CLASS[variant]} ${className}`.trim()}
    >
      <MessageCircle size={16} aria-hidden="true" />
      <span>{text}</span>
      {withArrow && <ArrowUpRight size={15} aria-hidden="true" />}
    </a>
  );
};

/**
 * Inline variant for list rows and card footers, where a full button would be
 * too heavy. Same link and message logic, styled as a text action.
 */
export const WhatsAppLink: React.FC<Omit<BaseProps, 'withArrow' | 'variant'>> = props => {
  const { service, intent, message, label, source, className = '' } = props;

  return (
    <a
      href={buildHref(props)}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackClickWhatsApp(source ?? service ?? intent ?? 'WhatsApp link')}
      className={`jas-wa-link ${className}`.trim()}
    >
      <span>{label ?? WHATSAPP_CTA.discuss}</span>
      <ArrowUpRight size={15} aria-hidden="true" />
    </a>
  );
};
