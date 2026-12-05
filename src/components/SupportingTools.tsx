import React, { lazy, Suspense, useState } from 'react';
import { Calculator, CalendarDays, ArrowUpRight, X } from 'lucide-react';
import { ScrollReveal } from './ScrollReveal';
import { motion, useReducedMotion } from 'framer-motion';

const FreeToolsSection = lazy(() => import('./FreeToolsSection').then(m => ({ default: m.FreeToolsSection })));

type Tool = 'calculator' | 'dates';

export function SupportingTools({ onOpenBookingModal }: { onOpenBookingModal: (service?: string) => void }) {
  const [active, setActive] = useState<Tool | null>(null);
  const reducedMotion = useReducedMotion();

  return (
    <section id="free-tools" className="jas-tools jas-section" aria-labelledby="tools-title">
      <div className="jas-wrap">
        <div className="jas-section-heading">
          <div>
            <p className="jas-kicker"><span>04</span> Helpful tools</p>
            <h2 id="tools-title">
              Small tools for
              <br />
              <em>everyday decisions.</em>
            </h2>
          </div>
          <p>
            Useful starting points for your accounting work. For advice specific to your business,
            speak with us.
          </p>
        </div>

        <div className="jas-tools-grid">
          <ScrollReveal>
            <button
              className="jas-tool-card"
              onClick={() => setActive(active === 'calculator' ? null : 'calculator')}
              aria-expanded={active === 'calculator'}
              aria-controls="tool-panel"
            >
              <span className="jas-tool-icon"><Calculator size={20} aria-hidden="true" /></span>
              <span>
                <strong>GST calculator</strong>
                <small>Estimate GST on an inclusive or exclusive amount.</small>
              </span>
              <ArrowUpRight size={18} aria-hidden="true" />
            </button>
          </ScrollReveal>
          <ScrollReveal delayMs={70}>
            <button
              className="jas-tool-card"
              onClick={() => setActive(active === 'dates' ? null : 'dates')}
              aria-expanded={active === 'dates'}
              aria-controls="tool-panel"
            >
              <span className="jas-tool-icon"><CalendarDays size={20} aria-hidden="true" /></span>
              <span>
                <strong>Compliance dates</strong>
                <small>Review general GST, income tax and TDS dates.</small>
              </span>
              <ArrowUpRight size={18} aria-hidden="true" />
            </button>
          </ScrollReveal>
        </div>
        <p className="jas-tools-disclaimer">
          For general guidance only. Deadlines and applicability can change; verify them for your
          circumstances.
        </p>
      </div>

      {active && (
        <motion.div
          id="tool-panel"
          className="jas-tool-panel"
          initial={reducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="jas-wrap">
            <div className="jas-tool-panel-top">
              <span>{active === 'calculator' ? 'GST calculator' : 'Compliance dates'}</span>
              <button onClick={() => setActive(null)} type="button">
                <X size={14} aria-hidden="true" /> Close tool
              </button>
            </div>
            <Suspense fallback={<p role="status">Loading tool…</p>}>
              <FreeToolsSection key={active} initialTab={active} onOpenBookingModal={onOpenBookingModal} />
            </Suspense>
          </div>
        </motion.div>
      )}
    </section>
  );
}
