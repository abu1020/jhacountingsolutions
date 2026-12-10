import React from 'react';
import { ArrowRight, ArrowUpRight, BookOpen, Calculator, ReceiptIndianRupee, ShieldCheck } from 'lucide-react';
import { COMPANY_CONTENT } from '../data/content';
import { ScrollReveal } from './ScrollReveal';
import { whatsappLinkForService } from '../lib/whatsapp';
import { WhatsAppButton } from './WhatsAppCta';

const icons: Record<string, React.ComponentType<{ size?: number; strokeWidth?: number; className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  'gst-services': ReceiptIndianRupee,
  'income-tax': Calculator,
  'accounting': BookOpen,
  'other-compliances': ShieldCheck
};

interface ServicesSectionProps {
  onViewAllServices?: () => void;
}

export const ServicesSection: React.FC<ServicesSectionProps> = ({ onViewAllServices }) => {
  const services = COMPANY_CONTENT.services;

  return (
    <section id="services" className="jas-services jas-section" aria-labelledby="services-title">
      <div className="jas-wrap">
        <div className="jas-section-heading">
          <div>
            <p className="jas-kicker"><span>01</span> Our services</p>
            <h2 id="services-title">
              Everyday essentials.
              <br />
              <em>Handled with care.</em>
            </h2>
          </div>
          <div>
            <p>
              From keeping the books in order to staying on top of statutory deadlines, find the
              practical support your business needs.
            </p>
          </div>
        </div>

        <div className="jas-service-grid">
          {services.map((service, i) => {
            const Icon = icons[service.id] || ReceiptIndianRupee;
            const number = String(i + 1).padStart(2, '0');
            return (
              <ScrollReveal key={service.id} className="h-full" delayMs={i * 70}>
                <article className="jas-service-card" aria-labelledby={`service-${service.id}-title`}>
                  <div className="jas-card-top">
                    <span className="jas-service-icon">
                      <Icon size={30} strokeWidth={1.4} aria-hidden={true} />
                    </span>
                    <span>{number} <i style={{ fontStyle: 'normal', padding: '0 4px' }}>—</i> 04</span>
                  </div>
                  <h3 id={`service-${service.id}-title`}>{service.title}</h3>
                  <p>{service.shortDesc}</p>
                  <ul className="jas-card-features">
                    {service.features.map(feature => (
                      <li key={feature}>
                        <ArrowUpRight size={14} aria-hidden="true" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <a
                    href={whatsappLinkForService(service.title)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="jas-card-link"
                    aria-label={`Ask about ${service.title} on WhatsApp (opens in a new tab)`}
                  >
                    Ask about {service.title.toLowerCase()} <ArrowRight size={15} aria-hidden="true" />
                  </a>
                </article>
              </ScrollReveal>
            );
          })}
        </div>

        <div className="jas-service-inquiry">
          <div>
            <span>A good place to begin.</span>
            <strong>Tell us what you’re working through.</strong>
            <p>We’ll help you find the right support and agree the scope before work begins.</p>
          </div>
          <WhatsAppButton
            variant="dark"
            intent="consultation"
            label="Discuss your requirements"
            source="Services_Section"
          />
        </div>

        {onViewAllServices && (
          <p className="jas-services-all">
            <button type="button" className="jas-button jas-button-outline" onClick={onViewAllServices}>
              See all services &amp; plans <ArrowRight size={16} aria-hidden="true" />
            </button>
          </p>
        )}

        <p className="jas-service-note">
          <span aria-hidden="true">✳</span>
          Services and deliverables are subject to your requirements and agreed engagement terms.
        </p>
      </div>
    </section>
  );
};
