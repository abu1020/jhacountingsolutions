import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { ScrollReveal } from './ScrollReveal';
import { whatsappLink } from '../lib/whatsapp';
import { COMPANY_CONTENT } from '../data/content';

export const TestimonialsCarousel: React.FC = () => (
  <section id="about" className="jas-why jas-section" aria-labelledby="about-title">
    <div className="jas-wrap">
      <div className="jas-why-grid">
        <ScrollReveal>
          <div className="jas-about-visual">
            <div className="jas-about-visual-geo" aria-hidden="true" />
            <span className="jas-about-index">A NOTE ON HOW WE WORK</span>
            <img
              src="/brand/jas-monogram.svg"
              alt="Jha Accounting Solutions monogram"
              width="164"
              height="164"
              className="jas-about-monogram"
              loading="lazy"
              decoding="async"
            />
            <div className="jas-about-quote">
              <span aria-hidden="true">“</span>
              <p>Clear books give you a clearer view.</p>
            </div>
            <span className="jas-about-coord">INDIA <i>·</i> REMOTE</span>
          </div>
        </ScrollReveal>

        <ScrollReveal delayMs={80}>
          <div>
            <p className="jas-kicker"><span>02</span> About us</p>
            <h2 id="about-title">
              More than keeping up.
              <br />
              <em>Ready for what’s next.</em>
            </h2>
            <p className="jas-why-intro">
              Jha Accounting Solutions provides professional accounting, taxation and compliance
              support for businesses across India. We focus on clear communication, careful work and
              the practical details that keep a business organised.
            </p>
            <p className="jas-why-intro" style={{ marginTop: '-0.5rem' }}>
              The way we work is simple: understand your requirements, agree the scope in writing, and
              handle the work with consistency — so you always know where things stand.
            </p>

            <div className="jas-about-principles">
              <div>
                <span>01</span>
                <b>Clarity first</b>
                <small>Understand the numbers, not just the forms.</small>
              </div>
              <div>
                <span>02</span>
                <b>Personal attention</b>
                <small>Support shaped around your requirements.</small>
              </div>
              <div>
                <span>03</span>
                <b>Steady follow-through</b>
                <small>Keep recurring work in view, on time.</small>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <a
                className="jas-why-link"
                href={whatsappLink('consultation')}
                target="_blank"
                rel="noopener noreferrer"
              >
                Start a conversation <ArrowUpRight size={15} aria-hidden="true" />
              </a>
              {COMPANY_CONTENT.brand.contactEmails.map((email) => (
                <a key={email} className="jas-why-link" href={`mailto:${email}`}>
                  {email}
                </a>
              ))}
            </div>
          </div>
        </ScrollReveal>
      </div>
    </div>
  </section>
);
