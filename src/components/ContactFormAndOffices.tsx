import React from 'react';
import {
  MapPin, Phone, Mail, Clock, ShieldCheck, MessageCircle, ArrowUpRight, Check
} from 'lucide-react';
import { COMPANY_CONTENT } from '../data/content';
import { ScrollReveal } from './ScrollReveal';
import { trackClickPhone } from '../lib/analytics';
import { whatsappLink, WHATSAPP_CTA } from '../lib/whatsapp';
import { WhatsAppButton } from './WhatsAppCta';
import { OfficeHours } from './OfficeHours';

const START_STEPS = [
  'Open WhatsApp and send us a message — a pre-filled line is ready for you.',
  'Tell us your business type, registrations and what you need help with.',
  'We confirm the applicable scope, deliverables and professional fee in writing.'
];

const QUICK_INTENTS = [
  { label: 'General enquiry', message: 'Hello Jha Accounting Solutions, I would like to know more about your services.' },
  { label: 'GST services', message: 'Hello, I am interested in your GST services. Please share the details.' },
  { label: 'Income Tax services', message: 'Hello, I need assistance with Income Tax services.' },
  { label: 'New business setup', message: 'Hello, I would like assistance with starting a new business and its registrations.' },
  { label: 'GST + Income Tax package', message: 'Hello, I am interested in your GST + Income Tax package. Please share the details.' }
];

/**
 * Contact section.
 *
 * The public enquiry form that used to live here (and posted to Firestore) was
 * removed: every action is now a real https://wa.me/ link with a URL-encoded,
 * pre-filled message on the official practice number. The practice-information
 * panel is unchanged apart from wording. File name kept so existing route and
 * lazy-load wiring stay stable.
 */
export const ContactFormAndOffices: React.FC = () => {
  const { brand } = COMPANY_CONTENT;

  return (
    <section id="contact" className="jas-contact scroll-mt-20 lg:scroll-mt-24" aria-labelledby="contact-title">
      <div className="jas-wrap">
        <ScrollReveal>
          <div className="jas-contact-heading">
            <div>
              <p className="jas-kicker"><span>✳</span> Contact us</p>
              <h2 id="contact-title">
                Connect on WhatsApp
                <br />
                <em>with the practice.</em>
              </h2>
            </div>
            <p>
              No forms, no inbox queues. Message the practice desk directly on WhatsApp and get a
              reply during working hours, with scope and fees agreed in writing before work begins.
            </p>
          </div>
        </ScrollReveal>

        <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-8">
          {/* WhatsApp-first contact panel */}
          <div className="lg:col-span-7">
            <div className="jas-contact-panel">
              <div className="jas-contact-panel-head">
                <div>
                  <h3>Talk to the practice on WhatsApp</h3>
                  <small>Direct line · Mon–Sat, 10:00 am – 6:00 pm IST</small>
                </div>
                <span className="jas-contact-badge">Statutory desk</span>
              </div>

              <div className="jas-wa-panel">
                <div className="jas-wa-panel-lead">
                  <span className="jas-wa-panel-icon" aria-hidden="true">
                    <MessageCircle size={22} />
                  </span>
                  <div>
                    <p className="jas-wa-panel-title">{brand.primaryPhone}</p>
                    <p className="jas-wa-panel-sub">
                      One tap opens WhatsApp with a ready message. Send it, or write your own.
                    </p>
                  </div>
                </div>

                <WhatsAppButton
                  className="jas-wa-panel-cta"
                  intent="general"
                  label={WHATSAPP_CTA.primary}
                  source="Contact_Panel"
                  withArrow
                />

                <div className="jas-wa-steps">
                  <p className="jas-wa-steps-title">What happens next</p>
                  <ol>
                    {START_STEPS.map((step, index) => (
                      <li key={step}>
                        <span className="jas-wa-step-num" aria-hidden="true">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="jas-wa-quick">
                  <p className="jas-wa-steps-title">Start with a specific topic</p>
                  <ul>
                    {QUICK_INTENTS.map(item => (
                      <li key={item.label}>
                        <a
                          href={whatsappLink('general', item.message)}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${item.label} — open WhatsApp with a pre-filled message (opens in a new tab)`}
                        >
                          <span>{item.label}</span>
                          <ArrowUpRight size={14} aria-hidden="true" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Practice information */}
          <div className="space-y-4 lg:col-span-5">
            <div className="jas-dark rounded-2xl border border-navy-600 bg-navy-850 p-6 text-white sm:p-7">
              <div className="border-b border-navy-600 pb-4">
                <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-brand-teal-on-dark">Practice information</span>
                <h3 className="mt-1.5 text-lg font-bold text-white">{brand.name}</h3>
                <p className="mt-0.5 text-[12.5px] text-slate-300">{brand.leadPartnerTitle}</p>
              </div>

              <dl className="mt-5 space-y-4 text-[12.5px]">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-navy-500 bg-navy-800 text-brand-teal-on-dark">
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <dt className="text-[10px] uppercase tracking-[0.12em] text-slate-400">Practice operations</dt>
                    <dd className="mt-0.5 leading-relaxed text-slate-200">Serving businesses across India online and remotely.</dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-navy-500 bg-navy-800 text-brand-teal-on-dark">
                    <Phone className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <dt className="text-[10px] uppercase tracking-[0.12em] text-slate-400">Telephone / WhatsApp</dt>
                    <dd>
                      <a href={`tel:${brand.directMobileRaw}`} onClick={() => trackClickPhone(brand.primaryPhone)}
                        className="font-semibold text-white transition-colors hover:text-brand-teal-on-dark">
                        {brand.primaryPhone}
                      </a>
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-navy-500 bg-navy-800 text-brand-teal-on-dark">
                    <Mail className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <dt className="text-[10px] uppercase tracking-[0.12em] text-slate-400">Email addresses</dt>
                    {brand.contactEmails.map(email => (
                      <dd key={email}>
                        <a href={`mailto:${email}`} className="block break-all font-medium text-white transition-colors hover:text-brand-teal-on-dark">
                          {email}
                        </a>
                      </dd>
                    ))}
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-navy-500 bg-navy-800 text-amber-400">
                    <Clock className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <dt className="text-[10px] uppercase tracking-[0.12em] text-slate-400">Office hours</dt>
                    <dd className="mt-0.5 leading-relaxed text-slate-200">
                      Monday – Saturday · 10:00 AM – 6:00 PM IST
                      <br />
                      <span className="text-slate-300">Sunday: Closed · IST</span>
                    </dd>
                    <OfficeHours variant="inline" className="jas-hours--on-dark mt-2" showStatus />
                  </div>
                </div>
              </dl>

              <div className="mt-5 border-t border-navy-600 pt-4">
                <WhatsAppButton
                  className="jas-contact-secondary-cta"
                  variant="plain"
                  intent="consultation"
                  label={WHATSAPP_CTA.discuss}
                  source="Contact_Practice_Info"
                  withArrow
                />
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="flex items-start gap-2 text-[12.5px] leading-relaxed text-slate-600">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-teal" aria-hidden="true" />
                <span>
                  WhatsApp messages reach our practice desk directly. Please avoid sending passwords or
                  sensitive portal credentials in a chat.
                </span>
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <ul className="space-y-2 text-[12.5px] leading-relaxed text-slate-600">
                {['No forms to fill in', 'Reply during practice hours', 'Scope agreed before work begins'].map(item => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-teal" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
