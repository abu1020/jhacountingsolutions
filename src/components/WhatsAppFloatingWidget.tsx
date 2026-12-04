import React from 'react';
import { ArrowUpRight, MessageCircle } from 'lucide-react';
import { COMPANY_CONTENT } from '../data/content';
import { trackClickWhatsApp } from '../lib/analytics';

export const WhatsAppFloatingWidget: React.FC = () => (
  <a
    href={COMPANY_CONTENT.brand.whatsappLink}
    target="_blank"
    rel="noopener noreferrer"
    onClick={() => trackClickWhatsApp()}
    className="jas-whatsapp-float hidden md:inline-flex"
    title="Chat directly with Jha Accounting Solutions on WhatsApp"
    aria-label="Chat directly with Jha Accounting Solutions on WhatsApp (opens in a new tab)"
  >
    <MessageCircle className="jas-whatsapp-float-icon" size={22} aria-hidden="true" />
    <span>Chat on WhatsApp</span>
    <ArrowUpRight className="jas-whatsapp-float-arrow" size={16} aria-hidden="true" />
  </a>
);
