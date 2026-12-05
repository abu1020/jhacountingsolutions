import React from 'react';
import { ArrowDownRight, ArrowUpRight, Clock, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { COMPANY_CONTENT } from '../data/content';
import {
  CATALOGUE_ITEM_COUNT,
  CompliancePackage,
  MONTHLY_REFERENCE_PRICE,
  STARTUP_ENGAGEMENT,
  formatRupees
} from '../data/services';
import { PageHero } from './services/PageHero';
import { StartBusinessSection } from './services/StartBusinessSection';
import { CompliancePackagesSection } from './services/CompliancePackagesSection';
import { PackageTerms } from './services/PackageTerms';
import { ServiceCatalogue } from './services/ServiceCatalogue';
import { FinalCtaBanner } from './FinalCtaBanner';

interface Props {
  onOpenBookingModal: (service?: string) => void;
}

const HERO_STATS = [
  { label: 'Startup package', value: '2 free registrations' },
  { label: 'Compliance packages from', value: `${formatRupees(MONTHLY_REFERENCE_PRICE)} / month` },
  { label: 'Individual services', value: `${CATALOGUE_ITEM_COUNT} listed` }
];

/**
 * /services — the service-selling page.
 *
 * Order is deliberate and matches the brief: startup help first, packages
 * second, terms third, the full catalogue fourth, then the enquiry CTA.
 */
export const ServicesPage: React.FC<Props> = ({ onOpenBookingModal }) => {
  const { brand } = COMPANY_CONTENT;

  const handleSelectPackage = (pkg: CompliancePackage) => {
    onOpenBookingModal(`${pkg.name} package — ${formatRupees(pkg.price)} / ${pkg.periodLabel}`);
  };

  return (
    <div className="jas-services-page">
      <PageHero
        kicker="Services"
        title={
          <>
            Every registration, return
            <br />
            <em>and set of books — in one place.</em>
          </>
        }
        lede="Start a new business, put your GST and income tax compliance on one package, or pick a single service from the catalogue. Scope is always agreed in writing before work begins."
        stats={HERO_STATS}
        actions={
          <>
            <button
              type="button"
              className="jas-button jas-button-teal"
              onClick={() => onOpenBookingModal(STARTUP_ENGAGEMENT)}
            >
              Start your business <ArrowUpRight size={16} aria-hidden="true" />
            </button>
            <a className="jas-button jas-button-outline" href="#compliance-packages">
              See packages <ArrowDownRight size={16} aria-hidden="true" />
            </a>
          </>
        }
        aside={
          <div className="jas-page-hero-card">
            <p className="jas-page-hero-card-title">
              <ShieldCheck size={15} aria-hidden="true" />
              Speak to the practice desk
            </p>
            <a className="jas-page-hero-phone" href={`tel:${brand.directMobileRaw}`}>
              <Phone size={16} aria-hidden="true" />
              {brand.primaryPhone}
            </a>
            <ul className="jas-page-hero-facts">
              <li>
                <Clock size={14} aria-hidden="true" />
                Mon–Sat, 9:30 am – 6:30 pm IST
              </li>
              <li>
                <MapPin size={14} aria-hidden="true" />
                Online &amp; remote, across India
              </li>
              <li>
                <ShieldCheck size={14} aria-hidden="true" />
                No obligation — scope first, fees second
              </li>
            </ul>
          </div>
        }
      />

      <StartBusinessSection
        onOpenBookingModal={onOpenBookingModal}
        onOpenConsultation={() => onOpenBookingModal()}
        whatsappLink={brand.whatsappLink}
      />

      <CompliancePackagesSection onSelectPackage={handleSelectPackage} />

      <PackageTerms />

      <ServiceCatalogue onOpenBookingModal={onOpenBookingModal} />

      <FinalCtaBanner onOpenBookingModal={onOpenBookingModal} />
    </div>
  );
};
