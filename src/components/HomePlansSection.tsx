import React, { useState } from 'react';
import { ArrowRight, ArrowUpRight, Check, Clock, Minus, ShieldCheck, Sparkles } from 'lucide-react';
import { BASIC_PLAN, ADVANCED_PLAN, CUSTOM_PLAN, PLAN_DISCLAIMER, type BasicCycle, type AdvancedCycle } from '../data/services';
import { whatsappLink } from '../lib/whatsapp';
import { ScrollReveal } from './ScrollReveal';

interface Props {
  onViewAllServices?: () => void;
  sectionId?: string;
  kicker?: string;
}

function formatInr(amount: number): string {
  return amount.toLocaleString('en-IN');
}

const BASIC_CYCLES: { id: BasicCycle; label: string; period: string; badge?: string }[] = [
  { id: 'monthly', label: 'Monthly', period: 'month' },
  { id: 'quarterly', label: 'Quarterly', period: 'quarter' },
  { id: 'yearly', label: 'Yearly', period: 'year', badge: 'BEST VALUE' }
];

const ADVANCED_CYCLES: { id: AdvancedCycle; label: string; period: string; badge?: string }[] = [
  { id: 'monthly', label: 'Monthly', period: 'month' },
  { id: 'yearly', label: 'Yearly', period: 'year', badge: 'RECOMMENDED' }
];

type CompareValue = { kind: 'price'; amount: number; period: string; savings?: number; regular?: number } | { kind: 'text'; value: string } | { kind: 'na' };

const PRICE_ROWS: { label: string; basic: CompareValue; advanced: CompareValue; custom: CompareValue }[] = [
  {
    label: 'Monthly billing',
    basic: { kind: 'price', amount: BASIC_PLAN.prices.monthly, period: '/ month' },
    advanced: { kind: 'price', amount: ADVANCED_PLAN.prices.monthly, period: '/ month' },
    custom: { kind: 'text', value: 'Customised' }
  },
  {
    label: 'Quarterly billing',
    basic: { kind: 'price', amount: BASIC_PLAN.prices.quarterly, period: '/ quarter', savings: BASIC_PLAN.savings.quarterly, regular: BASIC_PLAN.prices.quarterly + BASIC_PLAN.savings.quarterly },
    advanced: { kind: 'na' },
    custom: { kind: 'text', value: 'Customised' }
  },
  {
    label: 'Yearly billing',
    basic: { kind: 'price', amount: BASIC_PLAN.prices.yearly, period: '/ year', savings: BASIC_PLAN.savings.yearly, regular: BASIC_PLAN.prices.yearly + BASIC_PLAN.savings.yearly },
    advanced: { kind: 'price', amount: ADVANCED_PLAN.prices.yearly, period: '/ year', savings: ADVANCED_PLAN.savings.yearly, regular: ADVANCED_PLAN.prices.yearly + ADVANCED_PLAN.savings.yearly },
    custom: { kind: 'text', value: 'Customised' }
  },
  {
    label: 'Yearly saving',
    basic: { kind: 'text', value: `Save ₹${formatInr(BASIC_PLAN.savings.yearly)} (~33% off)` },
    advanced: { kind: 'text', value: `Save ₹${formatInr(ADVANCED_PLAN.savings.yearly)} (~31% off)` },
    custom: { kind: 'text', value: 'Customised quotation' }
  }
];

function PriceCell({ value }: { value: CompareValue }) {
  if (value.kind === 'na') {
    return <span className="jas-compare-na"><Minus size={16} aria-hidden="true" /><span className="sr-only">Not available</span></span>;
  }
  if (value.kind === 'text') {
    return <span className="jas-compare-text">{value.value}</span>;
  }
  return (
    <span className="jas-compare-price">
      {value.savings && value.regular ? <span className="jas-compare-regular">₹{formatInr(value.regular)}</span> : null}
      <span className="jas-compare-amount">₹{formatInr(value.amount)}</span>
      <span className="jas-compare-period">{value.period}</span>
      {value.savings ? <span className="jas-compare-save">Save ₹{formatInr(value.savings)}</span> : null}
    </span>
  );
}

function TextCell({ value }: { value: CompareValue }) {
  if (value.kind === 'na') return <span className="jas-compare-na"><Minus size={16} aria-hidden="true" /><span className="sr-only">Not available</span></span>;
  if (value.kind === 'text') return <span className="jas-compare-text">{value.value}</span>;
  return <PriceCell value={value} />;
}

export const HomePlansSection: React.FC<Props> = ({ onViewAllServices, sectionId = 'pricing', kicker = '03' }) => {
  const [basicCycle, setBasicCycle] = useState<BasicCycle>('yearly');
  const [advancedCycle, setAdvancedCycle] = useState<AdvancedCycle>('yearly');

  const basicPrice = BASIC_PLAN.prices[basicCycle];
  const basicSavings = BASIC_PLAN.savings[basicCycle];
  const basicRegular = basicPrice + basicSavings;
  const advancedPrice = ADVANCED_PLAN.prices[advancedCycle];
  const advancedSavings = ADVANCED_PLAN.savings[advancedCycle];
  const advancedRegular = advancedPrice + advancedSavings;

  const wa = (text: string) => whatsappLink('packages', text);

  return (
    <section className="jas-home-plans jas-section" id={sectionId} aria-labelledby="pricing-title">
      <div className="jas-wrap">
        <div className="jas-section-heading">
          <div>
            <p className="jas-kicker"><span>{kicker}</span> Clear plans. Thoughtful support.</p>
            <h2 id="pricing-title">
              Support that fits.
              <br />
              <em>Room to move.</em>
            </h2>
          </div>
          <p>
            Choose the level that feels right for your business today. Every package starts with a
            clear scope and a straightforward conversation.
          </p>
        </div>

        <div className="jas-pricing-trust" aria-label="Pricing highlights">
          <span><ShieldCheck size={15} aria-hidden="true" /> Clear scope before work begins</span>
          <span><Sparkles size={15} aria-hidden="true" /> Transparent pricing in INR</span>
          <span><Clock size={15} aria-hidden="true" /> WhatsApp-first support</span>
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

              <div className="jas-plan-suitability">
                <span className="jas-plan-suitability-label">{BASIC_PLAN.suitabilityLabel}</span>
                <p>{BASIC_PLAN.suitability}</p>
              </div>

              <div className="jas-plan-price">
                <div className="jas-billing-switch" role="group" aria-label="Basic plan billing period">
                  {BASIC_CYCLES.map(cycle => (
                    <button
                      key={cycle.id}
                      type="button"
                      className={basicCycle === cycle.id ? 'is-active' : undefined}
                      aria-pressed={basicCycle === cycle.id}
                      onClick={() => setBasicCycle(cycle.id)}
                    >
                      {cycle.label}
                      {cycle.badge && <span className="jas-billing-badge">{cycle.badge}</span>}
                    </button>
                  ))}
                </div>

                <div className="jas-plan-amount">
                  <span className="rupee">₹</span>
                  <strong>{formatInr(basicPrice)}</strong>
                  <span className="jas-plan-period">/ {BASIC_CYCLES.find(c => c.id === basicCycle)?.period}</span>
                </div>
                {basicSavings > 0 && (
                  <p className="jas-plan-regular" aria-label={`Regular price ₹${formatInr(basicRegular)}`}>
                    <span className="jas-plan-regular-strike">₹{formatInr(basicRegular)}</span>
                    <span className="jas-plan-save-pill">Save ₹{formatInr(basicSavings)}</span>
                  </p>
                )}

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

              <p className="jas-plan-list-label">WHAT’S INCLUDED</p>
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

              <div className="jas-plan-suitability">
                <span className="jas-plan-suitability-label">{ADVANCED_PLAN.suitabilityLabel}</span>
                <p>{ADVANCED_PLAN.suitability}</p>
              </div>

              <div className="jas-plan-price">
                <div className="jas-billing-switch" role="group" aria-label="Advanced plan billing period">
                  {ADVANCED_CYCLES.map(cycle => (
                    <button
                      key={cycle.id}
                      type="button"
                      className={advancedCycle === cycle.id ? 'is-active' : undefined}
                      aria-pressed={advancedCycle === cycle.id}
                      onClick={() => setAdvancedCycle(cycle.id)}
                    >
                      {cycle.label}
                      {cycle.badge && <span className="jas-billing-badge">{cycle.badge}</span>}
                    </button>
                  ))}
                </div>

                <div className="jas-plan-amount">
                  <span className="rupee">₹</span>
                  <strong>{formatInr(advancedPrice)}</strong>
                  <span className="jas-plan-period">/ {ADVANCED_CYCLES.find(c => c.id === advancedCycle)?.period}</span>
                </div>
                {advancedSavings > 0 && (
                  <p className="jas-plan-regular" aria-label={`Regular price ₹${formatInr(advancedRegular)}`}>
                    <span className="jas-plan-regular-strike">₹{formatInr(advancedRegular)}</span>
                    <span className="jas-plan-save-pill">Save ₹{formatInr(advancedSavings)}</span>
                  </p>
                )}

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

              <p className="jas-plan-list-label">WHAT’S INCLUDED</p>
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
                <div className="jas-plan-amount jas-plan-amount-custom">
                  <strong>{CUSTOM_PLAN.priceValue.split(' ').slice(0, 1).join(' ')}<br />{CUSTOM_PLAN.priceValue.split(' ').slice(1).join(' ')}</strong>
                </div>
                <p className="jas-plan-price-note" style={{ marginTop: '0.6rem' }}>{CUSTOM_PLAN.priceNote}</p>
              </div>

              <p className="jas-plan-list-label">{CUSTOM_PLAN.inclusionsLabel}</p>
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

        {/* Comparison */}
        <div className="jas-compare" id="compare-plans" aria-labelledby="compare-title">
          <div className="jas-compare-head">
            <div>
              <p className="jas-compare-kicker">Compare plans</p>
              <h3 id="compare-title">See what fits your business.</h3>
            </div>
            <p>Actual payable prices, billing options, and inclusions — exactly as scoped.</p>
          </div>

          <div className="jas-compare-table-wrap" role="region" aria-label="Plan comparison" tabIndex={0}>
            <table className="jas-compare-table">
              <thead>
                <tr>
                  <th scope="col" className="jas-compare-th jas-compare-th-label">Plan details</th>
                  <th scope="col" className="jas-compare-th">
                    <span className="jas-compare-plan-name">Basic</span>
                    <span className="jas-compare-plan-sub">Business Compliance Plan</span>
                  </th>
                  <th scope="col" className="jas-compare-th is-featured">
                    <span className="jas-compare-pill">Most comprehensive</span>
                    <span className="jas-compare-plan-name">Advanced</span>
                    <span className="jas-compare-plan-sub">Business Compliance Plan</span>
                  </th>
                  <th scope="col" className="jas-compare-th">
                    <span className="jas-compare-plan-name">Custom</span>
                    <span className="jas-compare-plan-sub">Business solution</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {PRICE_ROWS.map((row) => (
                  <tr key={row.label}>
                    <th scope="row" className="jas-compare-row-label">{row.label}</th>
                    <td data-label="Basic"><TextCell value={row.basic} /></td>
                    <td data-label="Advanced" className="is-featured"><TextCell value={row.advanced} /></td>
                    <td data-label="Custom"><TextCell value={row.custom} /></td>
                  </tr>
                ))}
                <tr>
                  <th scope="row" className="jas-compare-row-label">Best for</th>
                  <td data-label="Basic"><span className="jas-compare-text">{BASIC_PLAN.suitability}</span></td>
                  <td data-label="Advanced" className="is-featured"><span className="jas-compare-text">{ADVANCED_PLAN.suitability}</span></td>
                  <td data-label="Custom"><span className="jas-compare-text">{CUSTOM_PLAN.description}</span></td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="jas-compare-inclusions">
            <div className="jas-compare-inclusions-col">
              <p className="jas-compare-inclusions-title"><span>Basic</span> includes</p>
              <ul>
                {BASIC_PLAN.inclusions.map(item => (
                  <li key={item}><Check size={15} aria-hidden="true" className="ok" /><span>{item}</span></li>
                ))}
              </ul>
              <a className="jas-compare-cta" href={wa(`Hello, I would like to enquire about the ${BASIC_PLAN.name}. Please share the next steps.`)} target="_blank" rel="noopener noreferrer">
                Choose Basic <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            </div>
            <div className="jas-compare-inclusions-col is-featured">
              <p className="jas-compare-inclusions-title"><span>Advanced</span> includes</p>
              <ul>
                {ADVANCED_PLAN.inclusions.map(item => (
                  <li key={item}><Check size={15} aria-hidden="true" className="ok" /><span>{item}</span></li>
                ))}
              </ul>
              <a className="jas-compare-cta is-featured" href={wa(`Hello, I would like to enquire about the ${ADVANCED_PLAN.name}. Please share the next steps.`)} target="_blank" rel="noopener noreferrer">
                Choose Advanced <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            </div>
            <div className="jas-compare-inclusions-col">
              <p className="jas-compare-inclusions-title"><span>Custom</span> includes</p>
              <ul>
                {CUSTOM_PLAN.inclusions.map(item => (
                  <li key={item}><Check size={15} aria-hidden="true" className="ok" /><span>{item}</span></li>
                ))}
              </ul>
              <a className="jas-compare-cta" href={wa('Hello, I would like to enquire about a customised business solution and quotation. Please share the next steps.')} target="_blank" rel="noopener noreferrer">
                Discuss requirements <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            </div>
          </div>
          <p className="jas-compare-note">All prices are in Indian rupees (₹). Final scope is confirmed after understanding your business requirements.</p>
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
