import React from 'react';
import { ArrowDownRight, ArrowUpRight, Clock, MapPin, MessageCircle, Phone, ShieldCheck } from 'lucide-react';
import { COMPANY_CONTENT } from '../data/content';
import {
  CATALOGUE_ITEM_COUNT,
  MONTHLY_REFERENCE_PRICE,
  formatRupees
} from '../data/services';
import { PageHero } from './services/PageHero';
import { StartBusinessSection } from './services/StartBusinessSection';
import { CompliancePackagesSection } from './services/CompliancePackagesSection';
import { PackageTerms } from './services/PackageTerms';
import { ServiceCatalogue } from './services/ServiceCatalogue';
import { FinalCtaBanner } from './FinalCtaBanner';
import { WHATSAPP_CTA, whatsappLink } from '../lib/whatsapp';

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
export const ServicesPage: React.FC = () => {
  const { brand } = COMPANY_CONTENT;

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
            <a
              className="jas-button jas-button-teal"
              href={whatsappLink('startup')}
              target="_blank"
              rel="noopener noreferrer"
            >
              {WHATSAPP_CTA.start} <ArrowUpRight size={16} aria-hidden="true" />
            </a>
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
            <a
              className="jas-page-hero-wa"
              href={whatsappLink('consultation')}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle size={15} aria-hidden="true" />
              {WHATSAPP_CTA.primary}
            </a>
            <ul className="jas-page-hero-facts">
              <li>
                <Clock size={14} aria-hidden="true" />
                Mon–Sat, 10:00 am – 6:00 pm IST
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

      <StartBusinessSection />

      <CompliancePackagesSection />

      <PackageTerms />

      <ServiceCatalogue />

      <FinalCtaBanner />
    </div>
  );
};
