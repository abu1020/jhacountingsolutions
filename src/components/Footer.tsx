import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { COMPANY_CONTENT } from '../data/content';
import { warmUpClientPortal } from '../config/portal';
import { SocialLinks } from './SocialLinks';
import { BrandLogoMark } from './BrandLogoMark';
import { WHATSAPP_CTA, whatsappLink } from '../lib/whatsapp';
import { WhatsAppButton } from './WhatsAppCta';
import { OfficeHours } from './OfficeHours';

interface Props {
  onNavigate: (view: 'home' | 'blog' | 'services' | 'analytics' | '404', sectionId?: string) => void;
  onOpenClientPortal?: () => void;
  onOpenAdminPortal?: () => void;
}

export const Footer: React.FC<Props> = ({ onNavigate, onOpenClientPortal, onOpenAdminPortal }) => {
  const { brand } = COMPANY_CONTENT;

  const scrollTop = () => {
    window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };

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
            <div className="jas-brand jas-brand-footer" style={{ cursor: 'default' }}>
              <BrandLogoMark />
              <span className="jas-brand-wordmark">
                <strong>Jha Accounting</strong>
                <small>Solutions</small>
              </span>
            </div>
            <p>Professional accounting, tax and compliance support to help your business stay organised and ready to grow.</p>
            <span>ONLINE &amp; REMOTE · INDIA</span>
          </div>

          <nav aria-labelledby="footer-explore">
            <h3 id="footer-explore">Explore</h3>
            <button onClick={() => onNavigate('services')}>Services</button>
            <button onClick={() => onNavigate('services', 'compliance-packages')}>Plans &amp; pricing</button>
            <button onClick={() => onNavigate('home', 'about')}>About us</button>
            <button onClick={() => onNavigate('home', 'resources')}>Resources</button>
            <button onClick={() => onNavigate('home', 'contact')}>Contact</button>
            <button onClick={() => onNavigate('blog')}>Insights</button>
          </nav>

          <div>
            <h3>Get in touch</h3>
            <a href={`tel:${brand.directMobileRaw}`}>{brand.primaryPhone}</a>
            {brand.contactEmails.map(email => (
              <a key={email} href={`mailto:${email}`}>{email}</a>
            ))}
            <a href={whatsappLink('general')} target="_blank" rel="noopener noreferrer">
              {WHATSAPP_CTA.primary} <ArrowUpRight size={13} aria-hidden="true" style={{ display: 'inline', verticalAlign: 'middle' }} />
            </a>
            <SocialLinks />
          </div>

          <div>
            <h3>Office hours</h3>
            <p style={{ margin: 0, color: '#E7E9E1', fontSize: '0.86rem' }}>Monday to Saturday</p>
            <p style={{ margin: '0.15rem 0 0', color: '#B8C5BC', fontSize: '0.84rem' }}>10:00 AM – 6:00 PM IST</p>
            <p style={{ margin: '0.15rem 0 0.9rem', color: '#B8C5BC', fontSize: '0.84rem' }}>Sunday: Closed</p>
            <OfficeHours variant="inline" className="jas-hours--on-dark" showStatus showOffClockNote />
            <div style={{ marginTop: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.7rem', alignItems: 'flex-start' }}>
              <button onMouseEnter={() => warmUpClientPortal()} onFocus={() => warmUpClientPortal()} onClick={onOpenClientPortal}>Client portal</button>
              <button onClick={onOpenAdminPortal} style={{ color: '#AAB9AF' }}>Admin portal</button>
            </div>
          </div>
        </div>

        <div className="jas-footer-bottom">
          <span>© {new Date().getFullYear()} Jha Accounting Solutions. All rights reserved.</span>
          <span>GST · Income Tax · TDS · Accounting</span>
          <button
            onClick={scrollTop}
            style={{ background: 'transparent', border: 0, color: 'var(--jas-gold)', font: 'inherit', cursor: 'pointer', letterSpacing: 'inherit' }}
          >
            Back to top ↑
          </button>
        </div>
      </div>
    </footer>
  );
};
