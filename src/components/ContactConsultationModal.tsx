import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle2, Send, MessageSquare, ShieldCheck, AlertCircle, Sparkles } from 'lucide-react';
import { COMPANY_CONTENT } from '../data/content';
import { getSubmitCooldownRemaining, markSubmitCompleted } from '../lib/resilience';
import { LoadingButton } from './LoadingButton';
import { useDialog } from '../hooks/useDialog';
import { consultationModalSchema, approvedServicesEnum, ConsultationModalData, validateField } from '../lib/validations';
import { WorldClassDropdown, DropdownOption } from './WorldClassDropdown';
import { COMPLIANCE_PACKAGES, SERVICE_PICKER_OPTIONS, formatRupees, packageEnquiryLabel } from '../data/services';

const ENTITY_TYPE_OPTIONS: DropdownOption[] = [
  { value: 'Private Limited', label: 'Private Limited Company', badge: 'ROC / MCA' },
  { value: 'LLP', label: 'Limited Liability Partnership (LLP)', badge: 'LLP Act' },
  { value: 'Proprietorship / Partnership', label: 'Proprietorship / Partnership', badge: 'MSME' },
  { value: 'Individual', label: 'Individual Assessee', badge: 'Personal' }
];

/**
 * Every service and package offered anywhere on the site, in the order a
 * visitor is likely to need it. Built from the services data layer so the
 * dropdown cannot drift from what the Services page advertises.
 */
const SERVICE_OPTIONS: DropdownOption[] = SERVICE_PICKER_OPTIONS.map(option => ({
  value: option.value,
  label: option.label,
  description: option.description,
  badge: option.badge
}));

/** Money shown beside the selection when a package is pre-selected. */
const PACKAGE_SUMMARY = new Map(
  COMPLIANCE_PACKAGES.map(pkg => [
    packageEnquiryLabel(pkg),
    { price: `${formatRupees(pkg.price)} / ${pkg.periodLabel}`, billing: pkg.billingLabel }
  ])
);

interface ContactConsultationModalProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedService?: string;
}

export const ContactConsultationModal: React.FC<ContactConsultationModalProps> = ({
  isOpen,
  onClose,
  preselectedService
}) => {
  const { brand } = COMPANY_CONTENT;

  const [formData, setFormData] = useState<ConsultationModalData>({
    fullName: '',
    workEmail: '',
    phone: '',
    businessType: 'Private Limited',
    serviceNeeded: approvedServicesEnum.safeParse(preselectedService).success ? preselectedService as ConsultationModalData['serviceNeeded'] : 'GST Compliance Services',
    message: ''
  });

  /** Package selected from the pricing cards (null for a plain enquiry). */
  const [activePackage, setActivePackage] = useState(
    preselectedService ? PACKAGE_SUMMARY.get(preselectedService) ?? null : null
  );

  const [errors, setErrors] = useState<Partial<Record<keyof ConsultationModalData, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<keyof ConsultationModalData, boolean>>>({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [referenceId, setReferenceId] = useState('');
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    const parsed = approvedServicesEnum.safeParse(preselectedService);
    if (parsed.success) {
      setFormData(prev => ({ ...prev, serviceNeeded: parsed.data }));
      setActivePackage(PACKAGE_SUMMARY.get(parsed.data) ?? null);
    } else {
      setActivePackage(null);
    }
  }, [preselectedService]);

  const dialogRef = useRef<HTMLDivElement>(null);
  useDialog(isOpen, onClose, dialogRef);

  if (!isOpen) return null;

  const handleInputChange = (field: keyof ConsultationModalData, value: string) => {
    if (field === 'serviceNeeded') setActivePackage(PACKAGE_SUMMARY.get(value) ?? null);
    setFormData(prev => ({ ...prev, [field]: value }));
    if (touched[field] || submitAttempted) {
      const errorMsg = validateField(consultationModalSchema, field, value);
      setErrors(prev => {
        const next = { ...prev };
        if (errorMsg) {
          next[field] = errorMsg;
        } else {
          delete next[field];
        }
        return next;
      });
    }
  };

  const handleInputBlur = (field: keyof ConsultationModalData) => {
    setTouched(prev => ({ ...prev, [field]: true }));
    const errorMsg = validateField(consultationModalSchema, field, formData[field]);
    setErrors(prev => {
      const next = { ...prev };
      if (errorMsg) {
        next[field] = errorMsg;
      } else {
        delete next[field];
      }
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setSubmitError('');
    setSubmitAttempted(true);

    const validationResult = consultationModalSchema.safeParse(formData);

    if (!validationResult.success) {
      const fieldErrors: Partial<Record<keyof ConsultationModalData, string>> = {};
      const allTouched: Partial<Record<keyof ConsultationModalData, boolean>> = {};

      validationResult.error.issues.forEach(issue => {
        const field = issue.path[0] as keyof ConsultationModalData;
        if (field && !fieldErrors[field]) {
          fieldErrors[field] = issue.message;
        }
      });

      (['fullName', 'workEmail', 'phone', 'businessType', 'serviceNeeded', 'message'] as const).forEach(k => {
        allTouched[k] = true;
      });

      setTouched(allTouched);
      setErrors(fieldErrors);

      const firstErrorField = validationResult.error.issues[0]?.path[0];
      if (firstErrorField) {
        const el = document.getElementById(`modal-${String(firstErrorField)}`);
        if (el) el.focus();
      }
      return;
    }

    const cooldownMs = getSubmitCooldownRemaining('modal-inquiry', 12_000);
    if (cooldownMs > 0) {
      setSubmitError(`Your previous request was just sent. Please wait ${Math.ceil(cooldownMs / 1000)} seconds before sending another.`);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      const { saveInquiry } = await import('../lib/firebase');
      const id = await saveInquiry({
        fullName: formData.fullName,
        email: formData.workEmail,
        phone: formData.phone,
        company: formData.businessType,
        service: formData.serviceNeeded,
        message: formData.message
      });

      markSubmitCompleted('modal-inquiry');
      setReferenceId(id || '');
      setIsSubmitted(true);
      setSubmitAttempted(false);
      setTouched({});
    } catch (err) {
      console.error('Error submitting consultation modal:', err);
      setSubmitError('We could not send your request. Please try again or contact us by phone or WhatsApp.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setIsSubmitted(false);
    setFormData({
      fullName: '',
      workEmail: '',
      phone: '',
      businessType: 'Private Limited',
      serviceNeeded: 'GST Compliance Services',
      message: ''
    });
    setErrors({});
    setTouched({});
    setSubmitAttempted(false);
    setActivePackage(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 overflow-y-auto">
      <div className="fixed inset-0 bg-navy-850/70 backdrop-blur-md transition-opacity" onClick={onClose} />

      <div ref={dialogRef} role="dialog" aria-modal="true" aria-label="Request a consultation" tabIndex={-1} className="relative bg-white text-slate-800 rounded-2xl shadow-2xl border border-slate-200 w-full max-w-xl overflow-hidden z-10 my-auto">
        
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 bg-white p-5 sm:p-6">
          <div>
            <p className="inline-flex items-center gap-1.5 rounded-full border border-brand-teal/25 bg-brand-sage-light px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-brand-teal-strong">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Consultation desk
            </p>
            <h3 className="mt-2 text-lg font-bold tracking-tight text-navy-850 sm:text-xl">
              Request a consultation
            </h3>
            <p className="mt-0.5 text-[12.5px] text-slate-500">
              Direct contact with our team — scope agreed before work begins.
            </p>
          </div>
          <button
            onClick={onClose}
            className="shrink-0 rounded-xl p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-navy-850"
            aria-label="Close consultation modal"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Form or Confirmation (CSS Selector 1) */}
        <div className="p-6 sm:p-8 space-y-5 bg-white text-slate-700 overflow-hidden">
          <AnimatePresence mode="wait">
            {isSubmitted ? (
              <motion.div
                key="consultation-success"
                initial={{ opacity: 0, y: 16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="text-center space-y-5 py-4 bg-emerald-50/70 border border-brand-teal/30 rounded-2xl p-6 sm:p-8 shadow-2xs"
              >
                {/* Subtle Animated Checkmark with Pulsing Aura */}
                <div className="relative mx-auto flex h-16 w-16 items-center justify-center">
                  <span className="absolute inset-0 rounded-full bg-brand-teal/10" aria-hidden="true" />
                  <motion.span
                    initial={{ scale: 0.86, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className="relative z-10 grid h-12 w-12 place-items-center rounded-full bg-brand-teal text-white"
                  >
                    <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                  </motion.span>
                </div>

                {/* Staggered Heading & Context */}
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.18, duration: 0.3 }}
                  className="space-y-2"
                >
                  <h4 className="text-lg font-bold text-navy-850 sm:text-xl">
                    Consultation Request Received
                  </h4>

                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/95 border border-brand-teal/35 text-xs font-mono font-bold text-brand-teal shadow-2xs">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Reference ID: {referenceId}</span>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-md mx-auto pt-1 font-sans">
                    Thank you, <strong className="text-navy-850 font-bold">{formData.fullName}</strong>. We have logged your inquiry for <span className="font-semibold text-navy-850 bg-white/80 px-2 py-0.5 rounded border border-slate-200/80">{formData.serviceNeeded}</span>{activePackage ? ` (${activePackage.price}, ${activePackage.billing.toLowerCase()})` : ''}. Your inquiry has been saved. You can also contact us directly if you need to follow up.
                  </p>
                </motion.div>

                {/* What Happens Next Guidance Box */}
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3, duration: 0.3 }}
                  className="bg-white/90 rounded-xl p-3.5 border border-slate-200/80 text-left text-xs space-y-1.5 shadow-2xs max-w-md mx-auto"
                >
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 block">
                    What Happens Next
                  </span>
                  <div className="flex items-center gap-2 text-slate-700">
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-teal shrink-0" />
                    <span>Direct statutory scope review by our team</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-700">
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-teal shrink-0" />
                    <span>Your contact details were included with the inquiry</span>
                  </div>
                </motion.div>

                {/* Action Buttons */}
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4, duration: 0.3 }}
                  className="pt-2 flex flex-col sm:flex-row gap-3 justify-center"
                >
                  <a
                    href={brand.whatsappLink}
                    target="_blank"
                    rel="noreferrer"
                    className="jas-button jas-button-teal text-xs font-bold"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>Connect on WhatsApp</span>
                  </a>
                  <button
                    onClick={handleReset}
                    className="px-5 py-2.5 bg-white hover:bg-slate-50 text-navy-850 text-xs font-bold font-mono border border-slate-300 rounded-xl transition-colors cursor-pointer shadow-2xs active:scale-[0.98]"
                  >
                    Close Desk
                  </button>
                </motion.div>
              </motion.div>
            ) : (
              <motion.form
                key="consultation-form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, scale: 0.98, y: -8, transition: { duration: 0.2 } }}
                onSubmit={handleSubmit}
                noValidate
                className="space-y-4"
              >
              {activePackage && (
                <div className="jas-modal-package">
                  <span className="jas-modal-package-kicker">Selected package</span>
                  <div className="jas-modal-package-row">
                    <strong>{formData.serviceNeeded.replace(' package — ', ' — ')}</strong>
                    <span className="jas-modal-package-price">{activePackage.price}</span>
                  </div>
                  <span className="jas-modal-package-note">
                    {activePackage.billing}. Confirmed after scope review — nothing is charged automatically.
                  </span>
                </div>
              )}

              {submitAttempted && Object.keys(errors).length > 0 && (
                <div className="bg-rose-50 border border-rose-200 rounded-xl p-3 flex items-center gap-2.5 text-xs text-rose-700 animate-in fade-in duration-200">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>Please correct the highlighted fields before submitting your consultation request.</span>
                </div>
              )}

              <div className="space-y-1.5">
                <label htmlFor="modal-fullName" className="text-xs font-bold text-navy-850 uppercase tracking-wider block font-mono">
                  Your Full Name *
                </label>
                <input
                  id="modal-fullName"
                  type="text"
                  required
                  value={formData.fullName}
                  onChange={(e) => handleInputChange('fullName', e.target.value)}
                  onBlur={() => handleInputBlur('fullName')}
                  placeholder="e.g. Vikram Malhotra"
                  className={`w-full rounded-xl px-4 py-3 text-xs sm:text-sm text-navy-850 focus:outline-none focus:ring-2 font-sans transition-all shadow-2xs ${
                    (touched.fullName || submitAttempted) && errors.fullName
                      ? 'border border-rose-400 bg-rose-50/20 focus:border-rose-500 focus:ring-rose-500/20'
                      : 'bg-brand-surface focus:bg-white border border-slate-200 focus:border-brand-teal focus:ring-brand-teal/20'
                  }`}
                />
                {(touched.fullName || submitAttempted) && errors.fullName && (
                  <p className="text-[11px] text-rose-600 font-sans flex items-center gap-1 mt-1 animate-in fade-in duration-150">
                    <AlertCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                    <span>{errors.fullName}</span>
                  </p>
                )}
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="modal-workEmail" className="text-xs font-bold text-navy-850 uppercase tracking-wider block font-mono">
                    Email Address *
                  </label>
                  <input
                    id="modal-workEmail"
                    type="email"
                    required
                    value={formData.workEmail}
                    onChange={(e) => handleInputChange('workEmail', e.target.value)}
                    onBlur={() => handleInputBlur('workEmail')}
                    placeholder="vikram@entity.com"
                    className={`w-full rounded-xl px-4 py-3 text-xs sm:text-sm text-navy-850 focus:outline-none focus:ring-2 font-sans transition-all shadow-2xs ${
                      (touched.workEmail || submitAttempted) && errors.workEmail
                        ? 'border border-rose-400 bg-rose-50/20 focus:border-rose-500 focus:ring-rose-500/20'
                        : 'bg-brand-surface focus:bg-white border border-slate-200 focus:border-brand-teal focus:ring-brand-teal/20'
                    }`}
                  />
                  {(touched.workEmail || submitAttempted) && errors.workEmail && (
                    <p className="text-[11px] text-rose-600 font-sans flex items-center gap-1 mt-1 animate-in fade-in duration-150">
                      <AlertCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                      <span>{errors.workEmail}</span>
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="modal-phone" className="text-xs font-bold text-navy-850 uppercase tracking-wider block font-mono">
                    Phone / WhatsApp *
                  </label>
                  <input
                    id="modal-phone"
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    onBlur={() => handleInputBlur('phone')}
                    placeholder="+91 98765 43210"
                    className={`w-full rounded-xl px-4 py-3 text-xs sm:text-sm text-navy-850 focus:outline-none focus:ring-2 font-sans transition-all shadow-2xs ${
                      (touched.phone || submitAttempted) && errors.phone
                        ? 'border border-rose-400 bg-rose-50/20 focus:border-rose-500 focus:ring-rose-500/20'
                        : 'bg-brand-surface focus:bg-white border border-slate-200 focus:border-brand-teal focus:ring-brand-teal/20'
                    }`}
                  />
                  {(touched.phone || submitAttempted) && errors.phone && (
                    <p className="text-[11px] text-rose-600 font-sans flex items-center gap-1 mt-1 animate-in fade-in duration-150">
                      <AlertCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                      <span>{errors.phone}</span>
                    </p>
                  )}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <WorldClassDropdown
                    id="modal-businessType"
                    name="businessType"
                    label="Entity Type"
                    value={formData.businessType}
                    options={ENTITY_TYPE_OPTIONS}
                    onChange={(val) => handleInputChange('businessType', val as any)}
                    onBlur={() => handleInputBlur('businessType')}
                    error={(touched.businessType || submitAttempted) && errors.businessType ? errors.businessType : undefined}
                    variant="light"
                  />
                </div>

                <div className="space-y-1.5">
                  <WorldClassDropdown
                    id="modal-serviceNeeded"
                    name="serviceNeeded"
                    label="Service or package required *"
                    value={formData.serviceNeeded}
                    options={SERVICE_OPTIONS}
                    searchable
                    onChange={(val) => handleInputChange('serviceNeeded', val as any)}
                    onBlur={() => handleInputBlur('serviceNeeded')}
                    error={(touched.serviceNeeded || submitAttempted) && errors.serviceNeeded ? errors.serviceNeeded : undefined}
                    variant="light"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="modal-message" className="text-xs font-bold text-navy-850 uppercase tracking-wider block font-mono">
                  Your requirements *
                </label>
                <textarea
                  id="modal-message"
                  rows={4}
                  required
                  maxLength={1000}
                  value={formData.message || ''}
                  onChange={(e) => handleInputChange('message', e.target.value)}
                  onBlur={() => handleInputBlur('message')}
                  placeholder="A short description: what you sell, your GST status, return frequency, and what you need help with."
                  aria-describedby="modal-message-hint"
                  className={`w-full rounded-xl px-4 py-3 text-xs sm:text-sm text-navy-850 placeholder-slate-400 focus:outline-none focus:ring-2 font-sans transition-all shadow-2xs resize-none ${
                    (touched.message || submitAttempted) && errors.message
                      ? 'border border-rose-400 bg-rose-50/20 focus:border-rose-500 focus:ring-rose-500/20'
                      : 'bg-brand-surface focus:bg-white border border-slate-200 focus:border-brand-teal focus:ring-brand-teal/20'
                  }`}
                />
                {(touched.message || submitAttempted) && errors.message && (
                  <p className="text-[11px] text-rose-600 font-sans flex items-center gap-1 mt-1 animate-in fade-in duration-150">
                    <AlertCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                    <span>{errors.message}</span>
                  </p>
                )}
                <p id="modal-message-hint" className="text-[11px] text-slate-500">
                  {(formData.message || '').length}/1000 characters — a couple of sentences is enough.
                </p>
              </div>

              {submitError && <p role="alert" className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">{submitError}</p>}
              <div className="pt-2">
                <LoadingButton
                  type="submit"
                  isLoading={isSubmitting}
                  isSuccess={isSubmitted}
                  className="jas-button jas-button-teal w-full min-h-[50px] text-[13px] font-bold uppercase tracking-[0.08em]"
                >
                  <span>Submit Consultation Request</span>
                  <Send className="w-4 h-4 ml-1.5" />
                </LoadingButton>
              </div>

              <p className="text-[11px] text-slate-500 text-center font-sans">
                Specific service scope is subject to mutually agreed engagement terms and client applicability.
              </p>
            </motion.form>
          )}
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
};
