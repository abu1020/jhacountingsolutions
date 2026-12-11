import React from 'react';
import { ArrowDown, ArrowUpRight, Check } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { WHATSAPP_CTA } from '../lib/whatsapp';
import { WhatsAppButton } from './WhatsAppCta';
import { BASIC_PLAN, formatRupees, SERVICE_GROUPS } from '../data/services';

interface Props {
  onExploreServices: () => void;
}

const EASE = [0.22, 1, 0.36, 1] as const;

export const HeroSection: React.FC<Props> = ({ onExploreServices }) => {
  const reduced = useReducedMotion();
  const enter = (delay: number) =>
    reduced
      ? {}
      : {
          initial: { opacity: 0, y: 16 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.6, delay, ease: EASE }
        };

  return (
    <>
      <section className="jas-hero" aria-labelledby="hero-title">
        <div className="jas-wrap jas-hero-grid">
          <div className="jas-hero-copy">
            <motion.p {...enter(0.04)} className="jas-eyebrow">
              <span className="jas-eyebrow-line" aria-hidden="true" />
              Financial clarity for what’s next
            </motion.p>

            <motion.h1 id="hero-title" {...enter(0.1)}>
              Accounting, taxation &amp; compliance—<em>handled with care.</em>
            </motion.h1>

            <motion.p {...enter(0.16)}>
              Professional GST, income tax, TDS and bookkeeping support that helps your business
              stay organised, meet its obligations and move forward with confidence.
            </motion.p>

            <motion.div {...enter(0.22)} className="jas-hero-actions">
              <WhatsAppButton
                variant="primary"
                intent="consultation"
                label="Get started"
                source="Hero"
              />
              <button type="button" className="jas-button jas-button-outline" onClick={onExploreServices}>
                Explore services <ArrowDown size={16} aria-hidden="true" />
              </button>
            </motion.div>

            <motion.div {...enter(0.28)} className="jas-hero-note">
              <span className="jas-note-icon" aria-hidden="true"><Check size={12} /></span>
              <p>
                <strong style={{ color: 'var(--jas-charcoal)', fontWeight: 700 }}>Thoughtful support for the details behind your business.</strong>
                <br />
                Online &amp; remote across India · Scope and deliverables agreed before work begins.
              </p>
            </motion.div>

            <motion.div {...enter(0.34)} className="jas-hero-stats" aria-label="Key facts">
              <div className="jas-hero-stat">
                <strong>{SERVICE_GROUPS.length}</strong>
                <span>Service categories</span>
              </div>
              <div className="jas-hero-stat">
                <strong>{formatRupees(BASIC_PLAN.prices.monthly)}</strong>
                <span>Plans start / month</span>
              </div>
              <div className="jas-hero-stat">
                <strong>India</strong>
                <span>Online &amp; remote practice</span>
              </div>
            </motion.div>
          </div>

          <motion.div {...enter(0.14)} className="jas-hero-visual" aria-label="Jha Accounting Solutions — a clearer point of view">
            <div className="jas-hero-visual-grid" aria-hidden="true" />
            <div className="jas-hero-visual-ring ring-a" aria-hidden="true" />
            <div className="jas-hero-visual-ring ring-b" aria-hidden="true" />
            <div className="jas-hero-visual-frame" aria-hidden="true" />

            <div className="jas-hero-visual-top">
              <div className="jas-hero-visual-caption">
                <span>FIG. 01</span>
                <b>A clearer<br />point of view.</b>
              </div>
              <div className="jas-hero-stamp" aria-hidden="true">
                <strong>JAS</strong>
                <i />
                <small>ORDER IN THE<br />DETAILS</small>
              </div>
            </div>

            <ul className="jas-hero-visual-list" aria-label="Key service areas">
              <li>
                <span>01</span>
                <div>
                  <strong>GST &amp; tax</strong>
                  <small>Registrations, returns and reconciliations</small>
                </div>
              </li>
              <li>
                <span>02</span>
                <div>
                  <strong>Books &amp; records</strong>
                  <small>Accurate ledgers and clear reporting</small>
                </div>
              </li>
              <li>
                <span>03</span>
                <div>
                  <strong>Business compliance</strong>
                  <small>Practical support, made personal</small>
                </div>
              </li>
            </ul>

            <div className="jas-hero-visual-bottom">
              <span className="coord">ACROSS INDIA&nbsp;&nbsp;/&nbsp;&nbsp;REMOTE PRACTICE</span>
              <span className="mark" aria-hidden="true">J.</span>
            </div>
          </motion.div>
        </div>

        <div className="jas-hero-bottom">
          <span>01 <i style={{ fontStyle: 'normal', color: 'var(--jas-gold)', padding: '0 6px' }}>—</i> PRACTICAL FINANCIAL PARTNERSHIP</span>
          <a href="#services" onClick={(e) => { e.preventDefault(); onExploreServices(); }}>
            SCROLL TO EXPLORE <b aria-hidden="true">↓</b>
          </a>
        </div>
      </section>

      <section className="jas-proof-strip" aria-label="Practice focus">
        <div className="jas-proof-inner">
          <div className="jas-proof-intro">
            A considered approach<br /><em>to the numbers.</em>
          </div>
          <div className="jas-proof-item">
            <span>01</span>
            <b>GST &amp; tax</b>
            <small>Clear compliance support</small>
          </div>
          <div className="jas-proof-item">
            <span>02</span>
            <b>Books &amp; records</b>
            <small>Consistent financial order</small>
          </div>
          <div className="jas-proof-item">
            <span>03</span>
            <b>Business compliance</b>
            <small>Practical help, made personal</small>
          </div>
          <div className="jas-proof-side">INDIA <i>·</i> REMOTE</div>
        </div>
      </section>
    </>
  );
};
