import React, { useState } from 'react';
import { ArrowUpRight, Clock, Mail, Phone, ShieldCheck } from 'lucide-react';
import { COMPANY_CONTENT } from '../data/content';
import { ScrollReveal } from './ScrollReveal';
import { trackClickPhone, trackClickWhatsApp } from '../lib/analytics';
import { WHATSAPP_CTA, whatsappLink } from '../lib/whatsapp';
import { WhatsAppButton } from './WhatsAppCta';
import { OfficeHours } from './OfficeHours';

const SERVICE_OPTIONS = [
  'GST compliance',
  'Income tax',
  'Accounting & bookkeeping',
  'TDS/TCS returns',
  'Business registration',
  'Basic Business Compliance Plan',
  'Advanced Business Compliance Plan',
  'Custom business solution',
  'Something else'
];

export const ContactFormAndOffices: React.FC = () => {
  const { brand } = COMPANY_CONTENT;
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    service: 'GST compliance',
    message: ''
  });
  const [notice, setNotice] = useState('');
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm(v => ({ ...v, [key]: e.target.value }));
  };
  const blur = (key: string) => () => setTouched(t => ({ ...t, [key]: true }));

  const errors = {
    name: form.name.trim().length < 2 ? 'Please enter at least 2 characters.' : '',
    email: !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email) ? 'Enter a valid email address.' : '',
    message: form.message.trim().length < 10 ? 'Please add at least 10 characters.' : ''
  };
  const invalid = !!(errors.name || errors.email || errors.message);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ name: true, email: true, message: true });
    if (invalid) {
      setNotice('Please check the highlighted fields and try again.');
      return;
    }
    const subject = encodeURIComponent(`Website enquiry: ${form.service}`);
    const body = encodeURIComponent(
      `Name: ${form.name}\nEmail: ${form.email}\nPhone: ${form.phone || 'Not provided'}\nService: ${form.service}\n\n${form.message}`
    );
    window.location.href = `mailto:${brand.primaryEmail}?subject=${subject}&body=${body}`;
    setNotice(`Your email app should open with this enquiry ready to send. If it does not, email ${brand.primaryEmail} directly.`);
  };

  return (
    <section id="contact" className="jas-contact" aria-labelledby="contact-title">
      <div className="jas-wrap">
        <div className="jas-contact-heading">
          <div>
            <p className="jas-kicker"><span>06</span> Contact us</p>
            <h2 id="contact-title">
              Make the numbers
              <br />
              <em>make sense.</em>
            </h2>
          </div>
          <p>
            Tell us a little about your business and what you need. We’ll take it from there —
            with scope and fees agreed before work begins.
          </p>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-8">
          <ScrollReveal className="lg:col-span-5">
            <div>
              <p style={{ color: '#60716B', fontSize: '1rem', lineHeight: 1.85, margin: '0 0 0.5rem', maxWidth: '28rem' }}>
                Reach out by WhatsApp, phone or email. We respond during working hours and keep the
                next step clear.
              </p>

              <div className="jas-contact-links">
                <a href={`mailto:${brand.primaryEmail}`} aria-label={`Email ${brand.primaryEmail}`}>
                  <span className="jas-contact-link-icon"><Mail size={18} aria-hidden="true" /></span>
                  <span>
                    <small>EMAIL</small>
                    <b>{brand.primaryEmail}</b>
                  </span>
                  <span className="jas-contact-link-arrow"><ArrowUpRight size={16} aria-hidden="true" /></span>
                </a>
                <a href={`tel:${brand.directMobileRaw}`} onClick={() => trackClickPhone('Contact_Phone')} aria-label={`Call ${brand.primaryPhone}`}>
                  <span className="jas-contact-link-icon"><Phone size={18} aria-hidden="true" /></span>
                  <span>
                    <small>PHONE / WHATSAPP</small>
                    <b>{brand.primaryPhone}</b>
                  </span>
                  <span className="jas-contact-link-arrow"><ArrowUpRight size={16} aria-hidden="true" /></span>
                </a>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center', marginBottom: '1.75rem' }}>
                <WhatsAppButton
                  intent="consultation"
                  label={WHATSAPP_CTA.primary}
                  source="Contact_Left"
                  variant="primary"
                />
              </div>

              <div style={{ padding: '1.25rem 0', borderTop: '1px solid #C9D0C6', display: 'flex', gap: '0.9rem', alignItems: 'flex-start' }}>
                <span className="jas-contact-link-icon" style={{ marginTop: 2 }}><Clock size={18} aria-hidden="true" /></span>
                <div>
                  <small style={{ display: 'block', color: '#7A8880', fontSize: '0.58rem', letterSpacing: '.15em', fontWeight: 700, marginBottom: '0.2rem' }}>OFFICE HOURS</small>
                  <b style={{ display: 'block', color: 'var(--jas-forest)', fontFamily: 'var(--jas-font-head)', fontSize: '0.92rem', fontWeight: 600 }}>Monday to Saturday</b>
                  <span style={{ display: 'block', color: '#5F706E', fontSize: '0.86rem', marginTop: '0.2rem' }}>10:00 AM – 6:00 PM IST · Sunday: Closed</span>
                  <div style={{ marginTop: '0.5rem' }}>
                    <OfficeHours variant="inline" showStatus showOffClockNote />
                  </div>
                </div>
              </div>

              <p style={{ marginTop: '1.25rem', display: 'flex', gap: '0.6rem', alignItems: 'flex-start', color: '#687773', fontSize: '0.8rem', lineHeight: 1.75 }}>
                <ShieldCheck size={16} style={{ flex: '0 0 auto', marginTop: 2, color: 'var(--jas-gold-deep)' }} aria-hidden="true" />
                <span>WhatsApp messages reach our practice desk directly. Please avoid sending passwords or sensitive portal credentials in a chat.</span>
              </p>
            </div>
          </ScrollReveal>

          <ScrollReveal className="lg:col-span-7" delayMs={80}>
            <div className="jas-contact-form-wrap">
              <form onSubmit={submit} noValidate>
                <div className="jas-form-title">
                  <span>LET’S GET ACQUAINTED</span>
                  <small>Fields marked * are required.</small>
                </div>

                <div className="jas-form-row">
                  <label className="jas-form-label">
                    Your name *
                    <input
                      type="text"
                      name="name"
                      autoComplete="name"
                      placeholder="Name"
                      maxLength={100}
                      value={form.name}
                      onChange={set('name')}
                      onBlur={blur('name')}
                      aria-invalid={touched.name && !!errors.name}
                    />
                    {touched.name && errors.name && <small className="jas-form-error">{errors.name}</small>}
                  </label>
                  <label className="jas-form-label">
                    Email address *
                    <input
                      type="email"
                      name="email"
                      autoComplete="email"
                      placeholder="you@company.com"
                      maxLength={254}
                      value={form.email}
                      onChange={set('email')}
                      onBlur={blur('email')}
                      aria-invalid={touched.email && !!errors.email}
                    />
                    {touched.email && errors.email && <small className="jas-form-error">{errors.email}</small>}
                  </label>
                </div>

                <div className="jas-form-row">
                  <label className="jas-form-label">
                    Phone number
                    <input
                      type="tel"
                      name="phone"
                      autoComplete="tel"
                      placeholder="Optional"
                      maxLength={30}
                      value={form.phone}
                      onChange={set('phone')}
                    />
                  </label>
                  <label className="jas-form-label">
                    What do you need help with? *
                    <select name="service" value={form.service} onChange={set('service')}>
                      {SERVICE_OPTIONS.map(option => <option key={option} value={option}>{option}</option>)}
                    </select>
                  </label>
                </div>

                <label className="jas-form-label">
                  A little about your requirements *
                  <textarea
                    name="message"
                    rows={4}
                    placeholder="What would you like help with?"
                    maxLength={1500}
                    value={form.message}
                    onChange={set('message')}
                    onBlur={blur('message')}
                    aria-invalid={touched.message && !!errors.message}
                  />
                  {touched.message && errors.message && <small className="jas-form-error">{errors.message}</small>}
                </label>

                {notice && <p className="jas-form-notice" role="status">{notice}</p>}

                <button type="submit" className="jas-button jas-button-dark jas-button-form">
                  Prepare email enquiry <ArrowUpRight size={16} aria-hidden="true" />
                </button>
                <p className="jas-form-notice" style={{ background: 'transparent', padding: 0, marginTop: '0.75rem', color: '#808A82' }}>
                  This opens your email app to send the enquiry directly to Jha Accounting Solutions.
                  Prefer WhatsApp?{' '}
                  <a
                    className="jas-wa-panel-cta"
                    href={whatsappLink('consultation')}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackClickWhatsApp('Contact_Form_Alt')}
                    style={{ color: 'var(--jas-gold-deep)', fontWeight: 700 }}
                  >
                    Message us instead
                  </a>.
                </p>
              </form>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
};
