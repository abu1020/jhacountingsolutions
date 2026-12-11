import React from 'react';
import { ArrowDownRight, ArrowUpRight, Clock, MapPin, MessageCircle, Phone, ShieldCheck } from 'lucide-react';
import { COMPANY_CONTENT } from '../data/content';
import { SERVICE_GROUPS, BASIC_PLAN, formatRupees } from '../data/services';
import { PageHero } from './services/PageHero';
import { FinalCtaBanner } from './FinalCtaBanner';
import { WHATSAPP_CTA, whatsappLink, whatsappLinkForService } from '../lib/whatsapp';
import { HomePlansSection } from './HomePlansSection';
import { ScrollReveal } from './ScrollReveal';

const HERO_STATS = [
  { label: 'Service groups', value: '4 categories' },
  { label: 'Plans from', value: `${formatRupees(BASIC_PLAN.prices.monthly)} / month` },
  { label: 'Plan options', value: 'Basic · Advanced · Custom' }
];

export const ServicesPage: React.FC = () => {
  const { brand } = COMPANY_CONTENT;

  return (
    <div className="jas-services-page">
      <PageHero
        kicker="Services & plans"
        title={
          <>
            Every service, every plan
            <br />
            <em>— in one clear place.</em>
          </>
        }
        lede="A clear view of our services and plans. Choose the support you need and we’ll agree the scope before work begins."
        stats={HERO_STATS}
        actions={
          <>
            <a
              className="jas-button jas-button-teal"
              href={whatsappLink('consultation')}
              target="_blank"
              rel="noopener noreferrer"
            >
              {WHATSAPP_CTA.discuss} <ArrowUpRight size={16} aria-hidden="true" />
            </a>
            <a className="jas-button jas-button-outline" href="#compliance-packages">
              See plans <ArrowDownRight size={16} aria-hidden="true" />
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
                Scope and fees agreed before work begins
              </li>
            </ul>
          </div>
        }
      />

      <section id="all-services" className="jas-services jas-section" aria-labelledby="all-services-title">
        <div className="jas-wrap">
          <div className="jas-section-heading">
            <div>
              <p className="jas-kicker"><span>01</span> Our services</p>
              <h2 id="all-services-title">
                Everyday essentials.
                <br />
                <em>Handled with care.</em>
              </h2>
            </div>
            <p>
              From keeping the books in order to staying on top of statutory deadlines, find the
              practical support your business needs.
            </p>
          </div>

          <div className="jas-service-grid">
            {SERVICE_GROUPS.map((group, i) => (
              <ScrollReveal key={group.number} className="h-full" delayMs={i * 70}>
                <article className="jas-service-card">
                  <div className="jas-card-top">
                    <span className="jas-service-icon" style={{ fontFamily: 'var(--jas-font-head)', fontSize: '1.5rem', fontWeight: 700, color: 'var(--jas-forest)' }}>
                      {group.number}
                    </span>
                    <span>{group.number} <i style={{ fontStyle: 'normal', padding: '0 4px' }}>—</i> 04</span>
                  </div>
                  <h3>{group.title}</h3>
                  <p>{group.intro}</p>
                  <ul className="jas-card-features">
                    {group.items.map(item => (
                      <li key={item}>
                        <ArrowUpRight size={14} aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                  <a
                    href={whatsappLinkForService(group.title)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="jas-card-link"
                  >
                    Ask about {group.title.toLowerCase()} <ArrowUpRight size={15} aria-hidden="true" />
                  </a>
                </article>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      <HomePlansSection sectionId="compliance-packages" kicker="02" />

      <FinalCtaBanner />
    </div>
  );
};
