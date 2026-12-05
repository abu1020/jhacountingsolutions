import React, { useState } from 'react';
import { ChevronDown, FileText, Minus, Plus } from 'lucide-react';
import { PACKAGE_TERMS } from '../../data/services';

/**
 * Section 3 — package terms. Collapsed by default so the pricing cards keep the
 * visual weight, but always present in the DOM for search engines and screen
 * readers, and reachable in one keyboard stop.
 */
export const PackageTerms: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [openTerm, setOpenTerm] = useState<number | null>(null);

  return (
    <section id="package-terms" className="jas-terms" aria-labelledby="terms-title">
      <div className="jas-wrap">
        <div className="jas-terms-shell">
          <button
            type="button"
            className="jas-terms-toggle"
            onClick={() => setOpen(value => !value)}
            aria-expanded={open}
            aria-controls="package-terms-body"
          >
            <span className="jas-terms-toggle-icon">
              <FileText size={18} aria-hidden="true" />
            </span>
            <span className="jas-terms-toggle-copy">
              <h2 id="terms-title">Package terms &amp; conditions</h2>
              <span>
                {PACKAGE_TERMS.length} provisions covering eligibility, scope, amendments, statutory
                charges and payment.
              </span>
            </span>
            <ChevronDown
              size={18}
              aria-hidden="true"
              className={`jas-terms-chevron${open ? ' is-open' : ''}`}
            />
          </button>

          <div id="package-terms-body" className="jas-terms-body" hidden={!open}>
            <ol className="jas-terms-list">
              {PACKAGE_TERMS.map((term, index) => {
                const termOpen = openTerm === index;
                return (
                  <li key={term.title}>
                    <h3>
                      <button
                        type="button"
                        onClick={() => setOpenTerm(termOpen ? null : index)}
                        aria-expanded={termOpen}
                        aria-controls={`term-body-${index}`}
                      >
                        <span className="jas-terms-num" aria-hidden="true">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <span>{term.title}</span>
                        {termOpen ? (
                          <Minus size={15} aria-hidden="true" />
                        ) : (
                          <Plus size={15} aria-hidden="true" />
                        )}
                      </button>
                    </h3>
                    <div id={`term-body-${index}`} hidden={!termOpen}>
                      <p>{term.body}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
            <p className="jas-terms-foot">
              These provisions apply to the Monthly, Quarterly and Yearly compliance packages. They
              are read together with the written engagement letter, which prevails in case of any
              difference.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
