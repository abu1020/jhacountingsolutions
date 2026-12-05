import React from 'react';
import { ArrowUpRight, Calculator, FileText, BookOpen, Layers, Check } from 'lucide-react';
import { COMPANY_CONTENT } from '../data/content';
import { ScrollReveal } from './ScrollReveal';
import { BulkRequestLink } from './BulkRequestLink';

const summaries: Record<string, { description: string; benefits: string[] }> = {
  'gst-compliance': {
    description: 'Keep GST returns and input credit reconciliations organised.',
    benefits: ['Periodic GST returns', 'Input tax credit reconciliation', 'Annual returns, as applicable']
  },
  'income-tax': {
    description: 'Understand your tax position and prepare your annual return.',
    benefits: ['Income and advance tax computation', 'Annual return preparation']
  },
  'tds-tcs': {
    description: 'Stay on top of withholding tax returns and certificates.',
    benefits: ['Quarterly TDS/TCS returns', 'Deductee verification', 'TRACES certificate assistance']
  },
  'bookkeeping-accounting': {
    description: 'Maintain clear records and a reliable view of your accounts.',
    benefits: ['Ledger and trial balance review', 'Financial statement finalisation']
  }
};

const icons = [Layers, Calculator, FileText, BookOpen];
const images: Record<string, string> = {
  'gst-compliance': '/images/service-gst.webp',
  'income-tax': '/images/service-tax.webp',
  'tds-tcs': '/images/service-tds.webp',
  'bookkeeping-accounting': '/images/service-bookkeeping.webp'
};

export const ServicesSection: React.FC<{ onOpenBookingModal: (service?: string) => void }> = ({ onOpenBookingModal }) => (
  <section id="services" className="jas-services jas-section" aria-labelledby="services-title">
    <div className="jas-wrap">
      <div className="jas-section-heading">
        <div>
          <p className="jas-kicker"><span>01</span> Our services</p>
          <h2 id="services-title">
            The right support,
            <br />
            <em>right where you need it.</em>
          </h2>
        </div>
        <p>
          Four focused practice areas. Choose the work you need help with — we’ll discuss your
          requirements and agree on the scope of the engagement.
        </p>
      </div>

      <div className="jas-service-grid">
        {COMPANY_CONTENT.services.map((service, i) => {
          const Icon = icons[i];
          const summary = summaries[service.id];
          return (
            <ScrollReveal key={service.id} className="h-full" delayMs={i * 70}>
              <article className="jas-service-card" aria-labelledby={`service-${service.id}-title`}>
                <img
                  className="jas-service-image"
                  src={images[service.id]}
                  alt=""
                  width="800"
                  height="500"
                  loading="lazy"
                  decoding="async"
                />
                <div className="jas-service-body">
                  <div className="jas-card-top">
                    <span className="jas-service-icon"><Icon size={20} strokeWidth={1.6} aria-hidden="true" /></span>
                    <span>0{i + 1} / 04</span>
                  </div>
                  <h3 id={`service-${service.id}-title`}>{service.title}</h3>
                  <p>{summary.description}</p>
                  <ul className="jas-card-features">
                    {summary.benefits.map(feature => (
                      <li key={feature}>
                        <Check size={13} aria-hidden="true" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <button onClick={() => onOpenBookingModal(service.title)} className="jas-card-link">
                    Request a consultation <ArrowUpRight size={16} aria-hidden="true" />
                  </button>
                </div>
              </article>
            </ScrollReveal>
          );
        })}
      </div>

      <div className="jas-bulk-request">
        <div>
          <span>BULK CLIENT MANAGEMENT</span>
          <strong>Managing work for multiple clients?</strong>
          <p>Discuss your bulk accounting or tax service requirements with us.</p>
        </div>
        <BulkRequestLink className="jas-bulk-button" />
      </div>

      <div className="jas-service-inquiry">
        <div>
          <span>Not sure where to start?</span>
          <strong>Tell us what your business needs.</strong>
          <p>We’ll discuss the right scope for your requirements before work begins.</p>
        </div>
        <button className="jas-button jas-button-dark" onClick={() => onOpenBookingModal()}>
          Request a consultation <ArrowUpRight size={17} aria-hidden="true" />
        </button>
      </div>

      <p className="jas-service-note">
        <span aria-hidden="true">✳</span>
        Services and deliverables are subject to your requirements and agreed engagement terms.
      </p>
    </div>
  </section>
);
