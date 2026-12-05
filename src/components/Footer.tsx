import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { COMPANY_CONTENT } from '../data/content';
import { warmUpClientPortal } from '../config/portal';
import { SocialLinks } from './SocialLinks';
import { BrandLogoMark } from './BrandLogoMark';
import { WHATSAPP_CTA, whatsappLink, whatsappLinkForService } from '../lib/whatsapp';
import { WhatsAppButton } from './WhatsAppCta';
import { OfficeHours } from './OfficeHours';

interface Props {
  onNavigate: (view: 'home'|'blog'|'services'|'analytics'|'404', sectionId?: string) => void;
  onOpenClientPortal?: () => void;
  onOpenAdminPortal?: () => void;
}

export const Footer: React.FC<Props> = ({ onNavigate, onOpenClientPortal, onOpenAdminPortal }) => {
  const { brand, services } = COMPANY_CONTENT;
  return (
    <footer className="jas-footer" aria-labelledby="footer-title">
      <div className="jas-wrap">
        <div className="jas-footer-top">
          <div>
            <p className="jas-kicker light"><span aria-hidden="true">✳</span> Start a conversation</p>
            <h2 id="footer-title">
              Let’s make things
              <br />
              <em>clearer together.</em>
            </h2>
          </div>
          <WhatsAppButton
            variant="light"
            intent="consultation"
            label={WHATSAPP_CTA.primary}
            source="Footer"
          />
        </div>

        <div className="jas-footer-grid">
          <div className="jas-footer-brand">
            <div className="jas-brand jas-brand-footer">
              <BrandLogoMark />
              <span>JHA <small>ACCOUNTING SOLUTIONS</small></span>
            </div>
            <p>Thoughtful accounting and tax compliance support for businesses across India.</p>
            <span>ONLINE &amp; REMOTE · INDIA</span>
          </div>

          <nav aria-labelledby="footer-explore">
            <h3 id="footer-explore">EXPLORE</h3>
            <button onClick={() => onNavigate('home', 'services')}>Core services</button>
            <button onClick={() => onNavigate('home', 'about')}>Why us</button>
            <button onClick={() => onNavigate('home', 'free-tools')}>Free tools</button>
            <button onClick={() => onNavigate('home', 'gst-map')}>GST state information</button>
            <button onClick={() => onNavigate('home', 'required-documents')}>Required documents</button>
            <button onClick={() => onNavigate('home', 'industries')}>Industries</button>
            <button onClick={() => onNavigate('home', 'faq')}>FAQs</button>
            <button onClick={() => onNavigate('blog')}>Insights</button>
          </nav>

          <nav aria-labelledby="footer-services">
            <h3 id="footer-services">OUR SERVICES</h3>
            <button className="jas-footer-services-link" onClick={() => onNavigate('services')}>
              All services &amp; packages
            </button>
            {services.map(service => (
              <a
                key={service.id}
                href={whatsappLinkForService(service.title)}
                target="_blank"
                rel="noopener noreferrer"
              >
                {service.title}
              </a>
            ))}
            <button onMouseEnter={() => warmUpClientPortal()} onFocus={() => warmUpClientPortal()} onClick={onOpenClientPortal}>
              Client portal
            </button>
            <button onClick={onOpenAdminPortal}>Admin portal</button>
          </nav>

          <div>
            <h3>GET IN TOUCH</h3>
            <a href={`tel:${brand.directMobileRaw}`}>{brand.primaryPhone}</a>
            {brand.contactEmails.map(email => (
              <a key={email} href={`mailto:${email}`}>{email}</a>
            ))}
            <a href={whatsappLink('general')} target="_blank" rel="noopener noreferrer">
              {WHATSAPP_CTA.primary} <ArrowUpRight size={13} aria-hidden="true" />
            </a>
            <SocialLinks />
            <OfficeHours variant="inline" className="jas-hours--on-dark" showStatus showOffClockNote />
          </div>
        </div>

        <div className="jas-footer-bottom">
          <span>© {new Date().getFullYear()} Jha Accounting Solutions. All rights reserved.</span>
          <span>MADE FOR WHAT’S NEXT.</span>
        </div>
      </div>
    </footer>
  );
};
