import React from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  BadgeCheck,
  BookOpenCheck,
  Building2,
  FileCheck2,
  Info,
  MessageCircle,
  Percent,
  Receipt,
  ShieldCheck,
  Sparkles
} from 'lucide-react';
import { ScrollReveal } from '../ScrollReveal';
import { WHATSAPP_MESSAGES, whatsappLink } from '../../lib/whatsapp';
import {
  START_ELIGIBILITY,
  START_BUSINESS_BENEFITS,
  START_BUSINESS_FINE_PRINT,
  START_BUSINESS_PROMO,
  START_BUSINESS_STEPS
} from '../../data/services';

const BENEFIT_ICONS = [Receipt, FileCheck2, ShieldCheck, BookOpenCheck, Percent, FileCheck2, MessageCircle];

/**
 * Section 1 — the first and most prominent block on the Services page.
 * Everything promotional here is paired with its eligibility conditions.
 */
export const StartBusinessSection: React.FC = () => (
  <section
    id="start-your-business"
    className="jas-start jas-section"
    aria-labelledby="start-business-title"
  >
    <div className="jas-wrap">
      <div className="jas-start-layout">
        <div className="jas-start-copy">
          <p className="jas-kicker">
            <span>01</span> New business
          </p>
          <h2 id="start-business-title">
            Start your business
            <br />
            <em>with confidence</em>
          </h2>
          <p className="jas-start-lede">
            Starting a new business? We simplify your registration, taxation and accounting journey
            so you can focus on growing your business.
          </p>

          <div className="jas-start-actions">
            {/* "Start your business" reads as "show me the offer", so it moves
                to the eligibility/benefits block on this same page. The
                WhatsApp action follows immediately below it. */}
            <a className="jas-button jas-button-teal" href="#start-business-inclusions">
              Start your business <ArrowDownRight size={16} aria-hidden="true" />
            </a>
            <a
              className="jas-button jas-button-outline"
              href={whatsappLink('consultation')}
              target="_blank"
              rel="noopener noreferrer"
            >
              Get assistance on WhatsApp <MessageCircle size={16} aria-hidden="true" />
            </a>
          </div>

          <ul className="jas-start-audience">
            <li>
              <Building2 size={15} aria-hidden="true" />
              Individuals and proprietors
            </li>
            <li>
              <Sparkles size={15} aria-hidden="true" />
              Startups and new businesses
            </li>
            <li>
              <BadgeCheck size={15} aria-hidden="true" />
              First-time GST registrations
            </li>
          </ul>
        </div>

        <div className="jas-start-offer">
          <p className="jas-start-offer-top">
            <span>Business startup package</span>
            <span className="jas-start-offer-free">2 FREE inclusions</span>
          </p>
          <p className="jas-start-promo">{START_BUSINESS_PROMO}</p>
          <div className="jas-start-offer-facts">
            <div>
              <span>Professional fee</span>
              <strong>Waived for eligible engagements</strong>
            </div>
            <div>
              <span>Payable separately</span>
              <strong>Government, statutory &amp; third-party charges</strong>
            </div>
            <div>
              <span>Subject to</span>
              <strong>Eligibility, documents &amp; agreed engagement terms</strong>
            </div>
          </div>
          <p className="jas-start-offer-note">
            <Info size={14} aria-hidden="true" />
            Registration approval and processing timelines are decided by the concerned department.
            We assist with the application; approval is never guaranteed.
          </p>
          <a
            className="jas-start-offer-wa"
            href={whatsappLink('general', WHATSAPP_MESSAGES.startup)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Ask about the business startup package on WhatsApp (opens in a new tab)"
          >
            <MessageCircle size={15} aria-hidden="true" />
            Ask about eligibility on WhatsApp
          </a>
        </div>
      </div>

      <div className="jas-inclusion-note">
        <p className="jas-inclusion-note-title">Who it is for, and what “free” covers</p>
        <ul>
          {START_ELIGIBILITY.map(line => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </div>

      <h3 className="jas-subhead" id="start-business-inclusions">
        <span>What’s included</span>
        Seven inclusions, two of them free for eligible startup engagements.
      </h3>

      <div className="jas-benefit-grid">
        {START_BUSINESS_BENEFITS.map((benefit, index) => {
          const Icon = BENEFIT_ICONS[index % BENEFIT_ICONS.length];
          return (
            <ScrollReveal key={benefit.id} delayMs={index * 50} className="h-full">
              <article className="jas-benefit">
                <div className="jas-benefit-top">
                  <span className="jas-benefit-icon">
                    <Icon size={19} strokeWidth={1.7} aria-hidden="true" />
                  </span>
                  {benefit.free && <span className="jas-free-tag">Free</span>}
                </div>
                <h4>{benefit.title}</h4>
                <p>{benefit.description}</p>
                {benefit.note && <p className="jas-benefit-note">{benefit.note}</p>}
              </article>
            </ScrollReveal>
          );
        })}
      </div>

      <div className="jas-steps-block">
        <h3 className="jas-subhead">
          <span>How onboarding works</span>
          Six steps from first conversation to your first compliance cycle.
        </h3>
        <ol className="jas-start-steps">
          {START_BUSINESS_STEPS.map((step, index) => (
            <li key={step.title}>
              <span className="jas-start-step-num" aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              <div>
                <h4>{step.title}</h4>
                <p>{step.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="jas-fineprint">
        <p className="jas-fineprint-title">
          <Info size={14} aria-hidden="true" />
          Conditions for the free registration assistance
        </p>
        <ul>
          {START_BUSINESS_FINE_PRINT.map(line => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </div>
    </div>
  </section>
);
