import React from 'react';
import { ArrowUpRight, Check, Sparkles } from 'lucide-react';
import {
  CompliancePackage,
  formatRupees,
  getPackagePricing
} from '../../data/services';
import { whatsappLink } from '../../lib/whatsapp';

interface Props {
  pkg: CompliancePackage;
}

/**
 * One compliance package card. All pricing arithmetic comes from
 * `getPackagePricing` so a headline price can never disagree with the
 * savings shown beneath it.
 */
export const PackageCard: React.FC<Props> = ({ pkg }) => {
  const pricing = getPackagePricing(pkg);
  const isFeatured = pkg.emphasis === 'featured';
  const isSavings = pkg.emphasis === 'savings';

  return (
    <article
      className={`jas-plan${isFeatured ? ' jas-plan--featured' : ''}${isSavings ? ' jas-plan--savings' : ''}`}
      aria-labelledby={`plan-${pkg.id}-title`}
    >
      {pkg.badge && (
        <p className="jas-plan-badge">
          <Sparkles size={12} aria-hidden="true" />
          {pkg.badge}
        </p>
      )}

      <header className="jas-plan-head">
        <h3 id={`plan-${pkg.id}-title`}>{pkg.name}</h3>
        <p className="jas-plan-summary">{pkg.summary}</p>
      </header>

      <div className="jas-plan-price">
        <span className="jas-plan-amount">{formatRupees(pricing.price)}</span>
        <span className="jas-plan-period">/ {pkg.periodLabel}</span>
      </div>

      {pricing.months > 1 ? (
        <div className="jas-plan-compare">
          <span className="jas-plan-was">
            <span className="jas-plan-was-label">Regular monthly equivalent</span>
            <s>{formatRupees(pricing.regularPrice)}</s>
          </span>
          <span className="jas-plan-save">
            Save {formatRupees(pricing.savings)} · {pricing.discountPercent}%
          </span>
        </div>
      ) : (
        <div className="jas-plan-compare jas-plan-compare--single">
          <span className="jas-plan-was">
            <span className="jas-plan-was-label">Monthly equivalent</span>
            <span>{formatRupees(pricing.perMonth)}</span>
          </span>
          <span className="jas-plan-save jas-plan-save--quiet">No lock-in</span>
        </div>
      )}

      <p className="jas-plan-billing">{pkg.billingLabel} · professional fees only</p>

      <ul className="jas-plan-inclusions">
        {pkg.inclusions.map(item => (
          <li key={item}>
            <Check size={14} aria-hidden="true" />
            <span>{item}</span>
          </li>
        ))}
      </ul>

      <a
        className="jas-plan-cta"
        href={whatsappLink(
          'packages',
          `Hello, I am interested in your ${pkg.name} package (${formatRupees(pkg.price)} / ${pkg.periodLabel}). Please share the details.`
        )}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${pkg.cta} — open WhatsApp with the ${pkg.name} package details pre-filled (opens in a new tab)`}
      >
        {pkg.cta}
        <ArrowUpRight size={16} aria-hidden="true" />
      </a>

      <p className="jas-plan-foot">
        Government fees, late fees and third-party charges are billed separately.
      </p>
    </article>
  );
};
