import React from 'react';
import { ArrowUpRight, Phone } from 'lucide-react';
import { COMPANY_CONTENT } from '../data/content';

export const FinalCtaBanner: React.FC<{ onOpenBookingModal: (service?: string) => void }> = ({ onOpenBookingModal }) => (
  <section className="jas-mid-cta" aria-labelledby="mid-cta-title">
    <div className="jas-wrap jas-mid-cta-inner">
      <div>
        <p className="jas-kicker light"><span aria-hidden="true">✳</span> Here when you need us</p>
        <h2 id="mid-cta-title">
          Ready for a clearer
          <br />
          <em>way forward?</em>
        </h2>
        <p>Tell us what your business needs. We’ll start with a conversation.</p>
      </div>
      <div className="jas-mid-actions">
        <button className="jas-button jas-button-light" onClick={() => onOpenBookingModal()}>
          Book a consultation <ArrowUpRight size={16} aria-hidden="true" />
        </button>
        <a href={`tel:${COMPANY_CONTENT.brand.directMobileRaw}`}>
          <Phone size={15} aria-hidden="true" /> {COMPANY_CONTENT.brand.primaryPhone}
        </a>
      </div>
    </div>
  </section>
);
