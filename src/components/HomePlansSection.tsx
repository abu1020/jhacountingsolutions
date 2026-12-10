import React, { useState } from 'react';
import { ArrowRight, ArrowUpRight, Clock } from 'lucide-react';
import { BASIC_PLAN, ADVANCED_PLAN, CUSTOM_PLAN, PLAN_DISCLAIMER, PLAN_SUPPORT_NOTE, type BasicCycle, type AdvancedCycle } from '../data/services';
import { whatsappLink } from '../lib/whatsapp';
import { ScrollReveal } from './ScrollReveal';

interface Props {
  onViewAllServices?: () => void;
  sectionId?: string;
}

function formatInr(amount: number): string {
  return amount.toLocaleString('en-IN');
}

export const HomePlansSection: React.FC<Props> = ({ onViewAllServices, sectionId = 'pricing' }) => {
  const [basicCycle, setBasicCycle] = useState<BasicCycle>('yearly');
  const [advancedCycle, setAdvancedCycle] = useState<AdvancedCycle>('yearly');

  const basicPrice = BASIC_PLAN.prices[basicCycle];
  const basicSavings = BASIC_PLAN.savings[basicCycle];
  const advancedPrice = ADVANCED_PLAN.prices[advancedCycle];
  const advancedSavings = ADVANCED_PLAN.savings[advancedCycle];

  const wa = (text: string) => whatsappLink('packages', text);

  return (
    <section className="jas-home-plans jas-section" id={sectionId} aria-labelledby="pricing-title">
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
          {/* Basic */}
          <ScrollReveal delayMs={0} className="h-full">
            <article className="jas-plan-card">
              <div className="jas-plan-card-head">
                <span className="jas-plan-tier">{BASIC_PLAN.kicker}</span>
                <span className="jas-plan-badge">{BASIC_PLAN.badge}</span>
              </div>

              <h3>{BASIC_PLAN.nameLines[0]}<br />{BASIC_PLAN.nameLines[1]}</h3>
              <p className="jas-plan-desc">{BASIC_PLAN.description}</p>

              <div className="jas-plan-price">
                <span className="jas-plan-price-label">{BASIC_PLAN.suitabilityLabel}</span>
                <p style={{ margin: '0 0 1rem', color: '#5F6F6C', fontSize: '0.84rem', lineHeight: 1.7 }}>
                  {BASIC_PLAN.suitability}
                </p>

                <div className="jas-billing-switch" role="group" aria-label="Basic plan billing period">
                  {(['monthly', 'quarterly', 'yearly'] as BasicCycle[]).map(cycle => (
                    <button
                      key={cycle}
                      type="button"
                      className={basicCycle === cycle ? 'is-active' : undefined}
                      aria-pressed={basicCycle === cycle}
                      onClick={() => setBasicCycle(cycle)}
                    >
                      {cycle === 'monthly' ? 'Monthly' : cycle === 'quarterly' ? 'Quarterly' : 'Yearly'}
                      {cycle === 'yearly' && <span className="jas-billing-badge">BEST VALUE</span>}
                    </button>
                  ))}
                </div>

                <div className="jas-plan-amount">
                  <span className="rupee">₹</span>
                  <strong>{formatInr(basicPrice)}</strong>
                  <span className="jas-plan-period">/ {basicCycle === 'monthly' ? 'month' : basicCycle === 'quarterly' ? 'quarter' : 'year'}</span>
                </div>

                {basicSavings > 0 ? (
                  <p className="jas-plan-price-note">
                    <strong>✓ Save ₹{formatInr(basicSavings)}</strong>
                    {basicCycle === 'yearly' ? <> annually <b>· ~33% off</b></> : ' vs monthly billing'}
                  </p>
                ) : (
                  <p className="jas-plan-price-note">Billed monthly. Change plans as your needs grow.</p>
                )}
                {basicCycle === 'yearly' && (
                  <p className="jas-plan-price-note" style={{ marginTop: '0.3rem' }}>
                    ≈ ₹{formatInr(BASIC_PLAN.yearlyMonthlyEquivalent)} / month when billed yearly
                  </p>
                )}
              </div>

              <ul className="jas-plan-features">
                {BASIC_PLAN.inclusions.map(item => (
                  <li key={item}><span className="check" aria-hidden="true">✓</span><span>{item}</span></li>
                ))}
              </ul>

              <div className="jas-plan-cta">
                <a
                  className="jas-button jas-button-dark"
                  href={wa(`Hello, I would like to enquire about the ${BASIC_PLAN.name} — ${basicCycle} billing. Please share the next steps.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {BASIC_PLAN.cta} <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              </div>
              <p className="jas-plan-foot">{BASIC_PLAN.foot}</p>
            </article>
          </ScrollReveal>

          {/* Advanced */}
          <ScrollReveal delayMs={80} className="h-full">
            <article className="jas-plan-card is-featured">
              <div className="jas-plan-featured-label"><span aria-hidden="true">✳</span> MORE HANDS-ON SUPPORT</div>
              <div className="jas-plan-card-head">
                <span className="jas-plan-tier">{ADVANCED_PLAN.kicker}</span>
                <span className="jas-plan-badge gold">{ADVANCED_PLAN.badge}</span>
              </div>

              <h3>{ADVANCED_PLAN.nameLines[0]}<br />{ADVANCED_PLAN.nameLines[1]}</h3>
              <p className="jas-plan-desc">{ADVANCED_PLAN.description}</p>

              <div className="jas-plan-price">
                <span className="jas-plan-price-label">{ADVANCED_PLAN.suitabilityLabel}</span>
                <p style={{ margin: '0 0 1rem', color: '#5F6F6C', fontSize: '0.84rem', lineHeight: 1.7 }}>
                  {ADVANCED_PLAN.suitability}
                </p>

                <div className="jas-billing-switch" role="group" aria-label="Advanced plan billing period">
                  {(['monthly', 'yearly'] as AdvancedCycle[]).map(cycle => (
                    <button
                      key={cycle}
                      type="button"
                      className={advancedCycle === cycle ? 'is-active' : undefined}
                      aria-pressed={advancedCycle === cycle}
                      onClick={() => setAdvancedCycle(cycle)}
                    >
                      {cycle === 'monthly' ? 'Monthly' : 'Yearly'}
                      {cycle === 'yearly' && <span className="jas-billing-badge">RECOMMENDED</span>}
                    </button>
                  ))}
                </div>

                <div className="jas-plan-amount">
                  <span className="rupee">₹</span>
                  <strong>{formatInr(advancedPrice)}</strong>
                  <span className="jas-plan-period">/ {advancedCycle === 'yearly' ? 'year' : 'month'}</span>
                </div>

                {advancedSavings > 0 ? (
                  <p className="jas-plan-price-note">
                    <strong>✓ Save ₹{formatInr(advancedSavings)} per year</strong> · ~31% off
                  </p>
                ) : (
                  <p className="jas-plan-price-note">Monthly billing. Change plans at renewal.</p>
                )}
                {advancedCycle === 'yearly' && (
                  <p className="jas-plan-price-note" style={{ marginTop: '0.3rem' }}>
                    ≈ ₹{formatInr(ADVANCED_PLAN.yearlyMonthlyEquivalent)} / month · {ADVANCED_PLAN.yearlyMonthlyRateNote}
                  </p>
                )}
              </div>

              <ul className="jas-plan-features">
                {ADVANCED_PLAN.inclusions.map(item => (
                  <li key={item}><span className="check" aria-hidden="true">✓</span><span>{item}</span></li>
                ))}
              </ul>

              <div className="jas-plan-cta">
                <a
                  className="jas-button jas-button-teal"
                  href={wa(`Hello, I would like to enquire about the ${ADVANCED_PLAN.name} — ${advancedCycle} billing. Please share the next steps.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {ADVANCED_PLAN.cta} <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              </div>
              <p className="jas-plan-foot">{ADVANCED_PLAN.foot}</p>
            </article>
          </ScrollReveal>

          {/* Custom */}
          <ScrollReveal delayMs={160} className="h-full">
            <article className="jas-plan-card is-dark">
              <div className="jas-plan-card-head">
                <span className="jas-plan-tier">{CUSTOM_PLAN.kicker}</span>
                <span className="jas-plan-badge" style={{ background: 'transparent', borderColor: 'rgba(255,255,255,0.2)', color: '#E8C99B' }}>✳</span>
              </div>

              <h3>
                {CUSTOM_PLAN.nameLines[0]}<br />{CUSTOM_PLAN.nameLines[1]}<br /><em>{CUSTOM_PLAN.nameLines[2]}</em>
              </h3>
              <p className="jas-plan-desc">{CUSTOM_PLAN.description}</p>

              <div className="jas-plan-price">
                <span className="jas-plan-price-label">{CUSTOM_PLAN.priceLabel}</span>
                <div className="jas-plan-amount" style={{ alignItems: 'flex-start', flexDirection: 'column', gap: 0 }}>
                  <strong style={{ fontSize: '2.2rem', lineHeight: 1.1 }}>{CUSTOM_PLAN.priceValue.split(' ').slice(0, 1).join(' ')}<br />{CUSTOM_PLAN.priceValue.split(' ').slice(1).join(' ')}</strong>
                </div>
                <p className="jas-plan-price-note" style={{ marginTop: '0.6rem' }}>{CUSTOM_PLAN.priceNote}</p>
              </div>

              <p className="jas-plan-price-label" style={{ marginBottom: '0.5rem' }}>{CUSTOM_PLAN.inclusionsLabel}</p>
              <ul className="jas-plan-features">
                {CUSTOM_PLAN.inclusions.map(item => (
                  <li key={item}><span className="check" aria-hidden="true">✳</span><span>{item}</span></li>
                ))}
              </ul>

              <div className="jas-plan-cta">
                <a
                  className="jas-button jas-button-light"
                  href={wa('Hello, I would like to enquire about a customised business solution and quotation. Please share the next steps.')}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {CUSTOM_PLAN.cta} <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              </div>
              <p className="jas-plan-foot">{CUSTOM_PLAN.foot}</p>
            </article>
          </ScrollReveal>
        </div>

        <div className="jas-plans-note">
          <Clock size={18} className="jas-plans-note-icon" aria-hidden="true" />
          <p>
            <strong>Here when your business day needs us.</strong> Monday to Saturday, 10:00 AM–6:00 PM · Sunday: Closed
          </p>
          <span className="jas-plans-note-badge">APPLIES TO ALL PLANS</span>
        </div>
        <p className="jas-plan-disclaimer">{PLAN_DISCLAIMER}</p>

        {onViewAllServices && (
          <p style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <button type="button" className="jas-button jas-button-light" onClick={onViewAllServices}>
              See all services &amp; plans <ArrowRight size={16} aria-hidden="true" />
            </button>
          </p>
        )}
      </div>
    </section>
  );
};
