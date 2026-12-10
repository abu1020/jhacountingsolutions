import React from 'react';
import { ArrowRight, ArrowUpRight, Clock } from 'lucide-react';
import { COMPLIANCE_PACKAGES, getPackagePricing } from '../data/services';
import { whatsappLinkForService, WHATSAPP_CTA } from '../lib/whatsapp';
import { ScrollReveal } from './ScrollReveal';

interface Props {
  onViewAllServices?: () => void;
}

export const HomePlansSection: React.FC<Props> = ({ onViewAllServices }) => {
  return (
    <section className="jas-home-plans jas-section" id="pricing" aria-labelledby="pricing-title">
      <div className="jas-wrap">
        <div className="jas-section-heading">
          <div>
            <p className="jas-kicker"><span>03</span> Pricing &amp; packages</p>
            <h2 id="pricing-title">
              Clear plans.
              <br />
              <em>Thoughtful support.</em>
            </h2>
          </div>
          <p>
            Choose the level that feels right for your business today. Every package starts with a
            clear scope and a straightforward conversation.
          </p>
        </div>

        <div className="jas-plan-grid-home">
          {COMPLIANCE_PACKAGES.map((pkg, index) => {
            const pricing = getPackagePricing(pkg);
            const isYearly = pkg.id === 'yearly';
            const isQuarterly = pkg.id === 'quarterly';
            const featured = isYearly;
            const cardClass = featured ? 'is-featured' : isQuarterly ? '' : '';
            const badgeClass = isYearly ? 'gold' : '';
            return (
              <ScrollReveal key={pkg.id} delayMs={index * 80} className="h-full">
                <article className={`jas-plan-card ${cardClass}`.trim()}>
                  <div className="jas-plan-card-head">
                    <span className="jas-plan-tier">0{index + 1} / {pkg.periodLabel.toUpperCase()}</span>
                    {pkg.badge && <span className={`jas-plan-badge ${badgeClass}`.trim()}>{pkg.badge}</span>}
                  </div>

                  <h3>
                    {pkg.name.replace(' Compliance', '')}
                    <br />
                    <em>Compliance Plan</em>
                  </h3>
                  <p className="jas-plan-desc">{pkg.summary}</p>

                  <div className="jas-plan-price">
                    <span className="jas-plan-price-label">{pkg.billingLabel}</span>
                    <div className="jas-plan-amount">
                      <span className="rupee">₹</span>
                      <strong>{pkg.price.toLocaleString('en-IN')}</strong>
                      <span className="jas-plan-period">/ {pkg.months === 1 ? 'month' : pkg.months === 3 ? 'quarter' : 'year'}</span>
                    </div>
                    {pricing.savings > 0 ? (
                      <p className="jas-plan-price-note">
                        <strong>✓ Save ₹{pricing.savings.toLocaleString('en-IN')}</strong>
                        {' '}· ~{pricing.discountPercent}% off vs monthly billing
                      </p>
                    ) : (
                      <p className="jas-plan-price-note">Flexible monthly billing. Change plans at renewal.</p>
                    )}
                    {pkg.months > 1 && (
                      <p className="jas-plan-price-note" style={{ marginTop: '0.35rem' }}>
                        ≈ ₹{pricing.perMonth.toLocaleString('en-IN')} / month · ₹{pricing.regularPrice.toLocaleString('en-IN')} at monthly rates
                      </p>
                    )}
                  </div>

                  <ul className="jas-plan-features">
                    {pkg.inclusions.slice(0, 6).map(item => (
                      <li key={item}>
                        <span className="check" aria-hidden="true">✓</span>
                        <span>{item}</span>
                      </li>
                    ))}
                    {pkg.inclusions.length > 6 && (
                      <li>
                        <span className="check" aria-hidden="true">+</span>
                        <span>{pkg.inclusions.slice(6).join(' · ')}</span>
                      </li>
                    )}
                  </ul>

                  <div className="jas-plan-cta">
                    <a
                      className={`jas-button ${featured ? 'jas-button-teal' : 'jas-button-dark'}`}
                      href={whatsappLinkForService(`${pkg.name} plan (₹${pkg.price.toLocaleString('en-IN')} / ${pkg.periodLabel.toLowerCase()})`)}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {pkg.cta} <ArrowUpRight size={16} aria-hidden="true" />
                    </a>
                  </div>
                  <p className="jas-plan-foot">
                    {isYearly ? 'Best value for a full year of compliance.' : isQuarterly ? 'A steady rhythm for growing businesses.' : 'Good fundamentals. A solid start.'}
                  </p>
                </article>
              </ScrollReveal>
            );
          })}
        </div>

        <div className="jas-plans-note">
          <Clock size={18} className="jas-plans-note-icon" aria-hidden="true" />
          <p>
            <strong>Here when your business day needs us.</strong> Monday to Saturday, 10:00 AM – 6:00 PM IST · Sunday: Closed.
            <br />
            Plan suitability and final scope are confirmed after understanding your business requirements. Prices shown in Indian rupees.
          </p>
        </div>

        {onViewAllServices && (
          <p style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <button type="button" className="jas-button jas-button-light" onClick={onViewAllServices}>
              View all services &amp; packages <ArrowRight size={16} aria-hidden="true" />
            </button>
            <span style={{ color: '#C4D0C8', fontSize: '0.84rem' }}>Custom quotations available for business-specific needs.</span>
          </p>
        )}
      </div>
    </section>
  );
};
