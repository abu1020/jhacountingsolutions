import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin, Phone, Mail, Clock, Send, AlertCircle, ShieldCheck, Check,
  MessageSquare, RotateCcw, ArrowUpRight
} from 'lucide-react';
import { COMPANY_CONTENT } from '../data/content';
import {
  COMPLIANCE_PACKAGES,
  STARTUP_ENGAGEMENT,
  formatRupees,
  packageEnquiryLabel
} from '../data/services';
import { ScrollReveal } from './ScrollReveal';
import { LoadingButton } from './LoadingButton';
import { getSubmitCooldownRemaining, markSubmitCompleted } from '../lib/resilience';
import { trackFormSubmit, trackClickPhone } from '../lib/analytics';
import { contactFormSchema, ContactFormData, validateField } from '../lib/validations';
import { WorldClassDropdown, DropdownOption } from './WorldClassDropdown';

/**
 * Restrained success confirmation: a single stroke-drawn tick with no looping
 * motion, so the state change reads as confirmed rather than celebratory.
 */
const SuccessMark: React.FC = () => (
  <div className="relative mx-auto flex h-16 w-16 items-center justify-center">
    <span className="absolute inset-0 rounded-full bg-brand-teal/10" aria-hidden="true" />
    <motion.span
      initial={{ scale: 0.86, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
      className="relative z-10 grid h-12 w-12 place-items-center rounded-full bg-brand-teal text-white"
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.4"
        strokeLinecap="round" strokeLinejoin="round">
        <motion.path
          d="M5 12.6 10 17.5 19 7"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ delay: 0.12, duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
    </motion.span>
  </div>
);

/**
 * The shortlist for the home-page form: the four core services, the startup
 * engagement and the three packages. The full catalogue lives on /services.
 */
const CONTACT_SERVICE_OPTIONS: DropdownOption[] = [
  { value: 'GST Compliance Services', label: 'GST Compliance Services', description: 'GSTR-1, 3B, 2B ITC audit & reconciliation', badge: 'GST' },
  { value: 'Income Tax Return and Computation', label: 'Income Tax Return and Computation', description: 'Corporate, LLP & individual tax filing', badge: 'ITR' },
  { value: 'TDS/TCS Quarterly Returns', label: 'TDS/TCS Quarterly Returns', description: 'Quarterly forms 24Q, 26Q & TRACES certificates', badge: 'TDS' },
  { value: 'Bookkeeping and Accounting', label: 'Bookkeeping and Accounting', description: 'Ledgers, reconciliations & statutory reporting', badge: 'Accounts' },
  { value: STARTUP_ENGAGEMENT, label: 'Business Startup Package', description: 'Registrations, setup and first-year guidance', badge: 'New' },
  ...COMPLIANCE_PACKAGES.map(pkg => ({
    value: packageEnquiryLabel(pkg),
    label: `${pkg.name} package`,
    description: pkg.summary,
    badge: `${formatRupees(pkg.price)}/${pkg.periodLabel.toLowerCase()}`
  }))
];

const FIELD_ORDER = ['name', 'company', 'phone', 'email', 'serviceNeeded', 'message'] as const;

interface ContactFormAndOfficesProps {
  onOpenBookingModal: (service?: string) => void;
}

export const ContactFormAndOffices: React.FC<ContactFormAndOfficesProps> = ({ onOpenBookingModal }) => {
  const { brand } = COMPANY_CONTENT;

  const [formData, setFormData] = useState<ContactFormData>({
    name: '', company: '', phone: '', email: '', serviceNeeded: 'GST Compliance Services', message: ''
  });
  const [errors, setErrors] = useState<Partial<Record<keyof ContactFormData, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<keyof ContactFormData, boolean>>>({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [referenceId, setReferenceId] = useState('');
  const [submitError, setSubmitError] = useState('');

  const handleResetForm = () => {
    setFormData({ name: '', company: '', phone: '', email: '', serviceNeeded: 'GST Compliance Services', message: '' });
    setErrors({}); setTouched({}); setSubmitAttempted(false); setIsSuccess(false); setSubmitError('');
  };

  const setFieldError = (field: keyof ContactFormData, errorMsg: string | null | undefined) => {
    setErrors(prev => {
      const next = { ...prev };
      if (errorMsg) next[field] = errorMsg; else delete next[field];
      return next;
    });
  };

  const handleInputChange = (field: keyof ContactFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Validate live only after the field was touched or a submit was attempted.
    if (touched[field] || submitAttempted) setFieldError(field, validateField(contactFormSchema, field, value));
  };

  const handleInputBlur = (field: keyof ContactFormData) => {
    setTouched(prev => ({ ...prev, [field]: true }));
    setFieldError(field, validateField(contactFormSchema, field, formData[field]));
  };

  // Re-announce a recovered error state to assistive tech when it clears.
  useEffect(() => {
    if (isSuccess) setErrors({});
  }, [isSuccess]);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setSubmitError('');
    setSubmitAttempted(true);

    const validationResult = contactFormSchema.safeParse(formData);
    if (!validationResult.success) {
      const fieldErrors: Partial<Record<keyof ContactFormData, string>> = {};
      const allTouched: Partial<Record<keyof ContactFormData, boolean>> = {};
      validationResult.error.issues.forEach(issue => {
        const field = issue.path[0] as keyof ContactFormData;
        if (field && !fieldErrors[field]) fieldErrors[field] = issue.message;
      });
      FIELD_ORDER.forEach(k => { allTouched[k] = true; });
      setTouched(allTouched);
      setErrors(fieldErrors);
      const firstErrorField = validationResult.error.issues[0]?.path[0];
      if (firstErrorField) {
        const el = document.getElementById(`contact-${String(firstErrorField)}`);
        if (el) el.focus();
      }
      return;
    }

    // Client-side burst protection for high-traffic resilience
    const cooldownMs = getSubmitCooldownRemaining('contact-inquiry', 12_000);
    if (cooldownMs > 0) {
      setSubmitError(`Your previous inquiry was just received. Please wait ${Math.ceil(cooldownMs / 1000)} seconds before sending another.`);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      const { saveInquiry } = await import('../lib/firebase');
      const id = await saveInquiry({
        fullName: formData.name,
        company: formData.company,
        phone: formData.phone,
        email: formData.email,
        service: formData.serviceNeeded,
        message: formData.message
      });
      markSubmitCompleted('contact-inquiry');
      setReferenceId(id || '');
      trackFormSubmit(formData.serviceNeeded);
      setIsSuccess(true);
      setSubmitAttempted(false);
      setTouched({});
    } catch (err) {
      console.error('Contact submit error:', err);
      setSubmitError('We could not send your request. Your details are still here; please try again or contact us by phone or WhatsApp.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const fieldClass = (field: keyof ContactFormData) =>
    (touched[field] || submitAttempted) && errors[field] ? 'is-invalid' : '';

  const fieldError = (field: keyof ContactFormData) => {
    const message = (touched[field] || submitAttempted) ? errors[field] : undefined;
    if (!message) return null;
    return (
      <p className="mt-1.5 flex items-start gap-1.5 text-[12px] font-medium text-rose-600" role="alert">
        <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{message}</span>
      </p>
    );
  };

  return (
    <section id="contact" className="jas-contact scroll-mt-20 lg:scroll-mt-24" aria-labelledby="contact-title">
      <div className="jas-wrap">
        <ScrollReveal>
          <div className="jas-contact-heading">
            <div>
              <p className="jas-kicker"><span>07</span> Contact us</p>
              <h2 id="contact-title">
                Let’s talk about
                <br />
                <em>your business.</em>
              </h2>
            </div>
            <p>Tell us what you need. We’ll help you explore the right accounting or tax support.</p>
          </div>
        </ScrollReveal>

        <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Enquiry form */}
          <div className="lg:col-span-7">
            <div className="jas-contact-panel">
              <div className="jas-contact-panel-head">
                <div>
                  <h3>Send a consultation inquiry</h3>
                  <small>Reviewed by our practice desk</small>
                </div>
                <span className="jas-contact-badge">Statutory desk</span>
              </div>

              <AnimatePresence mode="wait">
                {isSuccess ? (
                  <motion.div
                    key="contact-success"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className="rounded-2xl border border-brand-teal/25 bg-brand-sage-light/70 p-6 text-center sm:p-8"
                    role="status"
                    aria-live="polite"
                  >
                    <SuccessMark />
                    <div className="mt-4 space-y-2">
                      {referenceId && (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-teal/30 bg-white px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-teal-strong">
                          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" /> Reference {referenceId}
                        </span>
                      )}
                      <h4 className="text-lg font-bold text-navy-850 sm:text-xl">Inquiry received</h4>
                      <p className="mx-auto max-w-md text-sm leading-relaxed text-slate-600">
                        Thank you, <strong className="text-navy-850">{formData.name}</strong>. Your inquiry for{' '}
                        <strong className="text-navy-850">{formData.serviceNeeded}</strong> has been recorded by our
                        practice desk.
                      </p>
                    </div>

                    <ul className="mx-auto mt-5 max-w-md space-y-1.5 rounded-xl border border-slate-200 bg-white p-4 text-left text-[12.5px] leading-relaxed text-slate-600">
                      {[
                        'Your inquiry and contact details have been saved for review.',
                        'We will respond using the phone number or email you provided.',
                        'For urgent matters, contact us directly by phone or WhatsApp.'
                      ].map(item => (
                        <li key={item} className="flex items-start gap-2">
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-teal" aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-5 flex flex-col items-center justify-center gap-2.5 sm:flex-row">
                      <button
                        type="button"
                        onClick={() => onOpenBookingModal(formData.serviceNeeded)}
                        className="jas-button jas-button-dark w-full sm:w-auto"
                      >
                        Discuss another request <ArrowUpRight size={15} aria-hidden="true" />
                      </button>
                      <button type="button" onClick={handleResetForm} className="jas-button jas-button-outline w-full sm:w-auto">
                        <RotateCcw size={14} aria-hidden="true" /> Send another inquiry
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.form
                    key="contact-form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    onSubmit={handleFormSubmit}
                    noValidate
                    className="space-y-4"
                  >
                    {submitAttempted && Object.keys(errors).length > 0 && (
                      <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-[12.5px] text-rose-700" role="alert">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
                        <span>Please correct the highlighted fields before sending your consultation request.</span>
                      </div>
                    )}

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="contact-name">Your full name <span aria-hidden="true">*</span></label>
                        <input
                          id="contact-name" type="text" required autoComplete="name"
                          value={formData.name}
                          onChange={e => handleInputChange('name', e.target.value)}
                          onBlur={() => handleInputBlur('name')}
                          placeholder="e.g. Vikram Malhotra"
                          aria-invalid={Boolean((touched.name || submitAttempted) && errors.name)}
                          aria-describedby={errors.name ? 'contact-name-error' : undefined}
                          className={fieldClass('name')}
                        />
                        <span id="contact-name-error">{fieldError('name')}</span>
                      </div>

                      <div>
                        <label htmlFor="contact-company">Business / entity name</label>
                        <input
                          id="contact-company" type="text" autoComplete="organization"
                          value={formData.company || ''}
                          onChange={e => handleInputChange('company', e.target.value)}
                          onBlur={() => handleInputBlur('company')}
                          placeholder="e.g. Alpha Solutions Pvt Ltd"
                          aria-invalid={Boolean((touched.company || submitAttempted) && errors.company)}
                          aria-describedby={errors.company ? 'contact-company-error' : undefined}
                          className={fieldClass('company')}
                        />
                        <span id="contact-company-error">{fieldError('company')}</span>
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="contact-phone">Phone number (WhatsApp) <span aria-hidden="true">*</span></label>
                        <input
                          id="contact-phone" type="tel" required autoComplete="tel"
                          value={formData.phone}
                          onChange={e => handleInputChange('phone', e.target.value)}
                          onBlur={() => handleInputBlur('phone')}
                          placeholder="+91 98765 43210"
                          aria-invalid={Boolean((touched.phone || submitAttempted) && errors.phone)}
                          aria-describedby={errors.phone ? 'contact-phone-error' : undefined}
                          className={fieldClass('phone')}
                        />
                        <span id="contact-phone-error">{fieldError('phone')}</span>
                      </div>

                      <div>
                        <label htmlFor="contact-email">Email address <span aria-hidden="true">*</span></label>
                        <input
                          id="contact-email" type="email" required autoComplete="email"
                          value={formData.email}
                          onChange={e => handleInputChange('email', e.target.value)}
                          onBlur={() => handleInputBlur('email')}
                          placeholder="name@company.com"
                          aria-invalid={Boolean((touched.email || submitAttempted) && errors.email)}
                          aria-describedby={errors.email ? 'contact-email-error' : undefined}
                          className={fieldClass('email')}
                        />
                        <span id="contact-email-error">{fieldError('email')}</span>
                      </div>
                    </div>

                    <div>
                      <WorldClassDropdown
                        id="contact-service"
                        name="serviceNeeded"
                        label="Service required *"
                        value={formData.serviceNeeded}
                        options={CONTACT_SERVICE_OPTIONS}
                        onChange={val => handleInputChange('serviceNeeded', val as any)}
                        onBlur={() => handleInputBlur('serviceNeeded')}
                        error={(touched.serviceNeeded || submitAttempted) && errors.serviceNeeded ? errors.serviceNeeded : undefined}
                        variant="light"
                      />
                    </div>

                    <div>
                      <label htmlFor="contact-message">Message or current accounting software (optional)</label>
                      <textarea
                        id="contact-message" rows={4}
                        value={formData.message || ''}
                        onChange={e => handleInputChange('message', e.target.value)}
                        onBlur={() => handleInputBlur('message')}
                        placeholder="Briefly state your requirements or software setup (Tally Prime, Zoho Books, etc.)…"
                        aria-invalid={Boolean((touched.message || submitAttempted) && errors.message)}
                        aria-describedby={errors.message ? 'contact-message-error' : undefined}
                        className={fieldClass('message')}
                      />
                      <span id="contact-message-error">{fieldError('message')}</span>
                    </div>

                    {submitError && (
                      <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-[13px] leading-relaxed text-red-700">
                        {submitError}
                      </p>
                    )}

                    <div className="pt-1">
                      <LoadingButton
                        type="submit"
                        isLoading={isSubmitting}
                        isSuccess={isSuccess}
                        className="jas-button jas-button-teal w-full min-h-[52px] text-[13px] font-bold uppercase tracking-[0.08em]"
                      >
                        <span>Send consultation request</span>
                        <Send className="ml-2 h-4 w-4" aria-hidden="true" />
                      </LoadingButton>
                      <p className="mt-2.5 text-center text-[11.5px] leading-relaxed text-slate-500">
                        Scope and deliverables are agreed before any work begins.
                      </p>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Practice information */}
          <div className="space-y-4 lg:col-span-5">
            <div className="jas-dark rounded-2xl border border-navy-600 bg-navy-850 p-6 text-white sm:p-7">
              <div className="border-b border-navy-600 pb-4">
                <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-brand-teal">Practice information</span>
                <h3 className="mt-1.5 text-lg font-bold text-white">{brand.name}</h3>
                <p className="mt-0.5 text-[12.5px] text-slate-300">{brand.leadPartnerTitle}</p>
              </div>

              <dl className="mt-5 space-y-4 text-[12.5px]">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-navy-500 bg-navy-800 text-brand-teal">
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <dt className="text-[10px] uppercase tracking-[0.12em] text-slate-400">Practice operations</dt>
                    <dd className="mt-0.5 leading-relaxed text-slate-200">Serving businesses across India online and remotely.</dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-navy-500 bg-navy-800 text-brand-teal">
                    <Phone className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <dt className="text-[10px] uppercase tracking-[0.12em] text-slate-400">Telephone / WhatsApp</dt>
                    <dd>
                      <a href={`tel:${brand.directMobileRaw}`} onClick={() => trackClickPhone(brand.primaryPhone)}
                        className="font-semibold text-white transition-colors hover:text-brand-teal">
                        {brand.primaryPhone}
                      </a>
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-navy-500 bg-navy-800 text-brand-teal">
                    <Mail className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <dt className="text-[10px] uppercase tracking-[0.12em] text-slate-400">Email addresses</dt>
                    {brand.contactEmails.map(email => (
                      <dd key={email}>
                        <a href={`mailto:${email}`} className="block break-all font-medium text-white transition-colors hover:text-brand-teal">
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
                  <div>
                    <dt className="text-[10px] uppercase tracking-[0.12em] text-slate-400">Working hours</dt>
                    <dd className="mt-0.5 leading-relaxed text-slate-200">Monday – Saturday · 09:30 AM – 06:30 PM IST</dd>
                  </div>
                </div>
              </dl>

              <div className="mt-5 border-t border-navy-600 pt-4">
                <a
                  href={brand.whatsappLink}
                  target="_blank"
                  rel="noreferrer"
                  className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-white/10 px-4 text-[12.5px] font-bold text-white transition-colors hover:bg-white/20"
                >
                  <MessageSquare className="h-4 w-4 text-brand-teal" aria-hidden="true" />
                  Chat on WhatsApp
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="flex items-start gap-2 text-[12.5px] leading-relaxed text-slate-600">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-teal" aria-hidden="true" />
                <span>
                  Your details are used only to respond to this inquiry. We do not publish client
                  information or share inquiry details.
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
