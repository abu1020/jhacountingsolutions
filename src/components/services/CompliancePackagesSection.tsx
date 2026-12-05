import React from 'react';
import { Info, ShieldCheck } from 'lucide-react';
import { PackageCard } from './PackageCard';
import {
  COMPLIANCE_PACKAGES,
  CompliancePackage,
  PACKAGE_SCOPE_NOTES
} from '../../data/services';

interface Props {
  onSelectPackage: (pkg: CompliancePackage) => void;
}

/**
 * Section 2 — the three GST + Income Tax compliance packages. Savings shown on
 * the cards are derived from the monthly reference price in the data layer.
 */
export const CompliancePackagesSection: React.FC<Props> = ({ onSelectPackage }) => (
  <section
    id="compliance-packages"
    className="jas-plans jas-section"
    aria-labelledby="packages-title"
  >
    <div className="jas-wrap">
      <div className="jas-section-heading">
        <div>
          <p className="jas-kicker">
            <span>02</span> Packages
          </p>
          <h2 id="packages-title">
            Complete GST &amp; Income Tax
            <br />
            <em>compliance packages</em>
          </h2>
        </div>
        <p>
          One professional compliance solution for your business. Simplify GST returns, income tax
          filing, reconciliation and ongoing taxation guidance with one convenient package.
        </p>
      </div>

      <div className="jas-plan-grid">
        {COMPLIANCE_PACKAGES.map(pkg => (
          <PackageCard key={pkg.id} pkg={pkg} onSelect={onSelectPackage} />
        ))}
      </div>

      <div className="jas-plan-scope">
        <p className="jas-plan-scope-title">
          <ShieldCheck size={15} aria-hidden="true" />
          Before you choose a package
        </p>
        <ul>
          {PACKAGE_SCOPE_NOTES.map(note => (
            <li key={note}>{note}</li>
          ))}
        </ul>
        <p className="jas-plan-scope-foot">
          <Info size={14} aria-hidden="true" />
          Package fees are professional fees. Nothing on this page is an automatic charge — every
          package starts with a conversation and a written scope.
        </p>
      </div>
    </div>
  </section>
);
