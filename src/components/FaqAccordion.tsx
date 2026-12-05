import React, { useState } from 'react';
import { Plus, Minus } from 'lucide-react';
import { COMPANY_CONTENT } from '../data/content';
import { ScrollReveal } from './ScrollReveal';

export const FaqAccordion: React.FC = () => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section id="faq" className="jas-faq jas-section" aria-labelledby="faq-title">
      <div className="jas-wrap jas-faq-grid">
        <div>
          <p className="jas-kicker"><span>04</span> Good to know</p>
          <h2 id="faq-title">
            Questions, meet
            <br />
            <em>clarity.</em>
          </h2>
          <p className="jas-faq-intro">
            A little more detail about our services and how we can work together.
          </p>
        </div>

        <div className="jas-faq-list">
          {COMPANY_CONTENT.faqs.map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <ScrollReveal key={faq.question}>
                <div className="jas-faq-item">
                  <h3>
                    <button
                      type="button"
                      onClick={() => setOpenIdx(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      aria-controls={`faq-answer-${idx}`}
                    >
                      <span>{faq.question}</span>
                      {isOpen ? <Minus size={17} aria-hidden="true" /> : <Plus size={17} aria-hidden="true" />}
                    </button>
                  </h3>
                  <div id={`faq-answer-${idx}`} hidden={!isOpen}>
                    <p>{faq.answer}</p>
                  </div>
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
};
