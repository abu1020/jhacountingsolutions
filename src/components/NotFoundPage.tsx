import React, { useState } from 'react';
import {
  Home, Search, ArrowRight, FileText, Calendar, Calculator, PhoneCall,
  MessageSquare, ShieldAlert, ReceiptText, BookOpen, ExternalLink
} from 'lucide-react';
import { COMPANY_CONTENT } from '../data/content';
import { WHATSAPP_CTA, whatsappLink } from '../lib/whatsapp';

interface NotFoundPageProps {
  attemptedPath?: string;
  onNavigateHome: () => void;
  onNavigateToSection: (sectionId: string) => void;
  onNavigateToBlog: () => void;
  onOpenClientPortal: () => void;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({
  attemptedPath = '',
  onNavigateHome,
  onNavigateToSection,
  onOpenClientPortal
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  type QuickLink = {
    title: string;
    description: string;
    category: string;
    icon: typeof FileText;
    badge: string;
    action?: () => void;
    href?: string;
  };

  const quickLinks: QuickLink[] = [
    { title: 'GST compliance services', description: 'Periodic GSTR-1 and GSTR-3B returns, GSTR-2B ITC reconciliation and annual returns.', category: 'Services', action: () => onNavigateToSection('services'), icon: FileText, badge: 'Service' },
    { title: 'Income tax return and computation', description: 'Annual return filing under Section 139 and quarterly advance tax computation.', category: 'Services', action: () => onNavigateToSection('services'), icon: Calculator, badge: 'Service' },
    { title: 'TDS/TCS quarterly returns', description: 'Chapter XVII-B verification, Forms 24Q, 26Q, 27Q and 27EQ, and TRACES certificates.', category: 'Services', action: () => onNavigateToSection('services'), icon: ReceiptText, badge: 'Service' },
    { title: 'Bookkeeping and accounting', description: 'Periodic ledger review, trial balance finalisation and financial statements.', category: 'Services', action: () => onNavigateToSection('services'), icon: BookOpen, badge: 'Service' },
    { title: 'Compliance dates & GST calculator', description: 'Reference dates for GST, income tax and TDS, plus a GST amount calculator.', category: 'Compliance', action: () => onNavigateToSection('free-tools'), icon: Calendar, badge: 'Tool' },
    { title: 'Contact us on WhatsApp', description: 'Tell us what your business needs on WhatsApp and agree a scope before work begins.', category: 'Consultation', href: whatsappLink('consultation'), icon: PhoneCall, badge: 'Desk' }
  ];

  const needle = searchQuery.trim().toLowerCase();
  const filteredLinks = needle === ''
    ? quickLinks
    : quickLinks.filter(item =>
        `${item.title} ${item.description} ${item.category}`.toLowerCase().includes(needle)
      );

  return (
    <div className="jas-notfound jas-dark">
      <div className="jas-wrap jas-notfound-inner">
        <p className="jas-notfound-badge">
          <ShieldAlert size={15} aria-hidden="true" />
          HTTP 404 · Page not found
        </p>

        <p className="jas-notfound-code" aria-hidden="true">404</p>
        <h1 className="jas-notfound-title">This page isn’t here.</h1>

        <p className="jas-notfound-copy">
          The address you followed does not exist on Jha Accounting Solutions, or it may have moved.
          Everything below is one click away.
        </p>

        {attemptedPath && (
          <p className="jas-notfound-path">
            <span>Requested path</span>
            <code>{attemptedPath}</code>
          </p>
        )}

        <div className="jas-notfound-actions">
          <button onClick={onNavigateHome} className="jas-button jas-button-teal">
            <Home size={16} aria-hidden="true" /> Return to homepage
          </button>
          <a
            href={whatsappLink('general')}
            target="_blank"
            rel="noopener noreferrer"
            className="jas-notfound-ghost"
          >
            <MessageSquare size={16} aria-hidden="true" /> {WHATSAPP_CTA.contact}
          </a>
        </div>

        <div className="jas-notfound-panel">
          <div className="jas-notfound-panel-head">
            <div>
              <h2>Looking for something specific?</h2>
              <p>Search our service areas, tools and consultation routes.</p>
            </div>
            <div className="jas-search jas-search--dark">
              <label htmlFor="notfound-search" className="sr-only">Search services</label>
              <Search size={15} className="jas-search-icon" aria-hidden="true" />
              <input
                id="notfound-search"
                type="text"
                placeholder="GST, ITR, TDS, bookkeeping…"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {filteredLinks.length > 0 ? (
            <div className="jas-notfound-links">
              {filteredLinks.map(item => {
                const Icon = item.icon;
                return (
                  item.href ? (
                    <a
                      key={item.title}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="jas-notfound-link"
                    >
                      <span className="jas-notfound-link-icon"><Icon size={16} aria-hidden="true" /></span>
                      <span className="jas-notfound-link-text">
                        <span className="jas-notfound-link-top">
                          <strong>{item.title}</strong>
                          <small>{item.badge}</small>
                        </span>
                        <span>{item.description}</span>
                      </span>
                      <ArrowRight size={15} aria-hidden="true" className="jas-notfound-link-arrow" />
                    </a>
                  ) : (
                    <button key={item.title} onClick={item.action} className="jas-notfound-link">
                      <span className="jas-notfound-link-icon"><Icon size={16} aria-hidden="true" /></span>
                      <span className="jas-notfound-link-text">
                        <span className="jas-notfound-link-top">
                          <strong>{item.title}</strong>
                          <small>{item.badge}</small>
                        </span>
                        <span>{item.description}</span>
                      </span>
                      <ArrowRight size={15} aria-hidden="true" className="jas-notfound-link-arrow" />
                    </button>
                  )
                );
              })}
            </div>
          ) : (
            <p className="jas-notfound-empty" role="status">
              No matches for “{searchQuery}”.{' '}
              <button type="button" onClick={() => setSearchQuery('')}>Clear search</button>
            </p>
          )}
        </div>

        <div className="jas-notfound-foot">
          <span>Practice helpline · {COMPANY_CONTENT.brand.primaryPhone} · Mon–Sat, 10:00 AM – 6:00 PM IST · Sunday closed</span>
          <div>
            <a href={whatsappLink('general')} target="_blank" rel="noopener noreferrer">
              <MessageSquare size={13} aria-hidden="true" /> WhatsApp
              <ExternalLink size={11} aria-hidden="true" />
            </a>
            {/* The portal is a separate deployment. This route opens the guided
                hand-off (with its own destination label) rather than a bare exit. */}
            <a
              href="/client-portal"
              onClick={event => {
                if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
                  event.preventDefault();
                  onOpenClientPortal();
                }
              }}
            >
              Client portal
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
