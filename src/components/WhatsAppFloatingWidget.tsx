import React from 'react';
import { ArrowUpRight, MessageCircle } from 'lucide-react';
import { trackClickWhatsApp } from '../lib/analytics';
import { whatsappLink } from '../lib/whatsapp';

export const WhatsAppFloatingWidget: React.FC = () => (
  <a
    href={whatsappLink('consultation')}
    target="_blank"
    rel="noopener noreferrer"
    onClick={() => trackClickWhatsApp('Floating_Widget')}
    className="jas-whatsapp-float hidden md:inline-flex"
    title="Chat directly with Jha Accounting Solutions on WhatsApp"
    aria-label="Chat directly with Jha Accounting Solutions on WhatsApp (opens in a new tab)"
  >
    <MessageCircle className="jas-whatsapp-float-icon" size={22} aria-hidden="true" />
    <span>Chat on WhatsApp</span>
    <ArrowUpRight className="jas-whatsapp-float-arrow" size={16} aria-hidden="true" />
  </a>
);
