import React from 'react';
import { ArrowDown, ArrowUpRight, Check, Phone } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { COMPANY_CONTENT } from '../data/content';
import { trackClickPhone } from '../lib/analytics';
import { WHATSAPP_CTA, whatsappLinkForService } from '../lib/whatsapp';
import { WhatsAppButton } from './WhatsAppCta';

interface Props {
  onExploreServices: () => void;
}

const serviceLabels: Record<string, { label: string; detail: string }> = {
  'gst-compliance': { label: 'GST compliance', detail: 'Returns & reconciliation' },
  'income-tax': { label: 'Income tax', detail: 'Returns & computation' },
  'tds-tcs': { label: 'TDS / TCS', detail: 'Quarterly returns' },
  'bookkeeping-accounting': { label: 'Bookkeeping', detail: 'Records & accounts' }
};

const EASE = [0.22, 1, 0.36, 1] as const;

export const HeroSection: React.FC<Props> = ({ onExploreServices }) => {
  const reduced = useReducedMotion();
  const enter = (delay: number) =>
    reduced
      ? {}
      : {
          initial: { opacity: 0, y: 16 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.55, delay, ease: EASE }
        };

  return (
    <section className="jas-hero" aria-labelledby="hero-title">
      <div className="jas-wrap jas-hero-grid jas-sales-hero">
        <div className="jas-hero-copy">
          <motion.p {...enter(0.04)} className="jas-eyebrow">
            <span className="jas-dot" aria-hidden="true" />
            Accounting &amp; tax support
            <span className="jas-eyebrow-line" aria-hidden="true" />
            India
          </motion.p>

          <motion.h1 id="hero-title" {...enter(0.1)}>
            Your tax and accounts,
            <br />
            <em>in clearer hands.</em>
          </motion.h1>

          <motion.p {...enter(0.16)}>
            From GST and income tax to TDS and bookkeeping, get practical support for the work your
            business needs done — with a scope agreed before any work begins.
          </motion.p>

          <motion.div {...enter(0.22)} className="jas-hero-actions">
            <WhatsAppButton
              variant="dark"
              intent="consultation"
              label={WHATSAPP_CTA.discuss}
              source="Hero"
            />
            <a
              className="jas-text-button"
              href={`tel:${COMPANY_CONTENT.brand.directMobileRaw}`}
              onClick={() => trackClickPhone('Hero_Call')}
            >
              <Phone size={15} aria-hidden="true" /> Call {COMPANY_CONTENT.brand.primaryPhone}
            </a>
          </motion.div>

          <motion.p {...enter(0.28)} className="jas-hero-note">
            <span className="jas-note-icon" aria-hidden="true"><Check size={12} /></span>
            <span>
              Online &amp; remote support across India
              <span aria-hidden="true"> · </span>
              Scope and deliverables agreed before work begins
            </span>
          </motion.p>
        </div>

        <motion.div
          {...enter(0.14)}
          className="jas-sales-selector"
          role="group"
          aria-labelledby="hero-services-title"
        >
          <div className="jas-sales-selector-top">
            <span>Let’s get started</span>
            <span>JHA / 04 services</span>
          </div>

          <div className="jas-sales-selector-heading">
            <div>
              <span>Support for your business</span>
              <h2 id="hero-services-title">
                What can we help
                <br />
                <em>you with?</em>
              </h2>
            </div>
            <span className="jas-sales-mark" aria-hidden="true">J<span>.</span></span>
          </div>

          <p>Choose a service to start a WhatsApp conversation.</p>

          <div className="jas-sales-options">
            {COMPANY_CONTENT.services.map(service => {
              const label = serviceLabels[service.id];
              return (
                <a
                  key={service.id}
                  href={whatsappLinkForService(service.title)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${service.title} — chat on WhatsApp (opens in a new tab)`}
                >
                  <span>
                    <strong>{label.label}</strong>
                    <small>{label.detail}</small>
                  </span>
                  <ArrowUpRight size={17} aria-hidden="true" />
                </a>
              );
            })}
          </div>

          <button type="button" className="jas-sales-all" onClick={onExploreServices}>
            See all services <ArrowDown size={15} aria-hidden="true" />
          </button>
        </motion.div>
      </div>

      <div className="jas-hero-bottom jas-wrap">
        <span>Built around your business</span>
        <span className="jas-bottom-line" aria-hidden="true" />
        <span>GST · Income tax · TDS / TCS · Bookkeeping</span>
      </div>
    </section>
  );
};
