import React from 'react';
import { ArrowUpRight, ShoppingBag, Rocket, Factory, Briefcase } from 'lucide-react';
import { COMPANY_CONTENT } from '../data/content';
import { ScrollReveal } from './ScrollReveal';
import { whatsappLink } from '../lib/whatsapp';

const icons = [ShoppingBag, Rocket, Factory, Briefcase];

export const IndustriesAndOutsourcing: React.FC = () => (
  <section id="industries" className="jas-industry jas-section" aria-labelledby="industries-title">
    <div className="jas-wrap">
      <div className="jas-section-heading">
        <div>
          <p className="jas-kicker"><span>06</span> Sector support</p>
          <h2 id="industries-title">
            Services shaped
            <br />
            <em>around your business.</em>
          </h2>
        </div>
        <p>Our accounting and compliance services support a range of business needs.</p>
      </div>

      <div className="jas-industry-grid">
        {COMPANY_CONTENT.industries.map((industry, i) => {
          const Icon = icons[i];
          return (
            <ScrollReveal key={industry.title} className="h-full" delayMs={i * 60}>
              <article>
                <span className="jas-tool-icon"><Icon size={20} aria-hidden="true" /></span>
                <h3>{industry.title}</h3>
                <p>{industry.description}</p>
                <a
                  href={whatsappLink('general', `Hello, I would like to discuss accounting support for ${industry.title.toLowerCase()}. Please share the details.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Discuss your requirements <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </article>
            </ScrollReveal>
          );
        })}
      </div>
    </div>
  </section>
);
