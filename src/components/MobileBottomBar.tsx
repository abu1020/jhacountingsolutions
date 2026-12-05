import React, { useState } from 'react';
import { useDialog } from '../hooks/useDialog';
import {
  Phone,
  MessageSquare,
  Calendar,
  Calculator,
  ShieldCheck,
  User as UserIcon,
  X,
  FileText,
  MapPin,
  ChevronRight,
  ExternalLink,
  Layers
} from 'lucide-react';
import { COMPANY_CONTENT } from '../data/content';
import { warmUpClientPortal } from '../config/portal';
import { trackClickPhone, trackClickWhatsApp, trackClickConsultation } from '../lib/analytics';

interface MobileBottomBarProps {
  onOpenBookingModal: (service?: string) => void;
  onOpenClientPortal?: () => void;
  onOpenAdminPortal?: () => void;
  onNavigateToSection?: (sectionId: string) => void;
}

export const MobileBottomBar: React.FC<MobileBottomBarProps> = ({
  onOpenBookingModal,
  onOpenClientPortal,
  onOpenAdminPortal,
  onNavigateToSection
}) => {
  const [isHubOpen, setIsHubOpen] = useState(false);
  const hubRef = React.useRef<HTMLDivElement>(null);
  useDialog(isHubOpen, () => setIsHubOpen(false), hubRef);

  const handleScrollTo = (id: string) => {
    setIsHubOpen(false);
    if (onNavigateToSection) {
      onNavigateToSection(id);
    } else {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
  };

  return (
    <>
      {/* Mobile Bottom Dock (Hidden on desktop md:) */}
      <nav
        aria-label="Mobile quick action navigation"
        className="jas-dark fixed bottom-0 inset-x-0 z-40 md:hidden bg-navy-850/95 backdrop-blur-xl border-t border-navy-500/90 shadow-[0_-8px_30px_rgba(0,0,0,0.45)] pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5 items-center h-16 px-1 max-w-lg mx-auto">
          
          {/* 1. Direct Phone Call */}
          <a
            href={`tel:${COMPANY_CONTENT.brand.directMobileRaw}`}
            onClick={() => trackClickPhone('Mobile_Bottom_Call')}
            className="flex min-h-11 flex-col items-center justify-center gap-1 py-1 text-slate-300 transition-colors hover:text-white active:scale-95"
            title="Direct Practice Desk Hotline"
          >
            <div className="relative">
              <Phone className="h-4 w-4 text-brand-teal-on-dark" aria-hidden="true" />
              <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-brand-teal-on-dark" aria-hidden="true" />
            </div>
            <span className="text-[10px] font-semibold tracking-tight">Call desk</span>
          </a>

          {/* 2. WhatsApp Direct */}
          <a
            href={COMPANY_CONTENT.brand.whatsappLink}
            target="_blank"
            rel="noreferrer"
            onClick={() => trackClickWhatsApp()}
            className="flex min-h-11 flex-col items-center justify-center gap-1 py-1 text-slate-300 transition-colors hover:text-white active:scale-95"
            title="Chat directly on WhatsApp"
          >
            <MessageSquare className="h-4 w-4 text-brand-teal-on-dark" aria-hidden="true" />
            <span className="text-[10px] font-semibold tracking-tight">WhatsApp</span>
          </a>

          {/* 3. Center Elevated Action: Book Consultation */}
          <div className="flex items-center justify-center">
            <button
              onClick={() => {
                trackClickConsultation('Mobile_Bottom_Bar');
                onOpenBookingModal();
              }}
              className="flex h-12 w-full max-w-[4.75rem] flex-col items-center justify-center gap-0.5 rounded-xl border border-brand-teal bg-brand-teal text-white transition-colors hover:bg-brand-teal-hover active:scale-95"
              title="Request a consultation"
              aria-label="Request a consultation"
            >
              <Calendar className="w-4 h-4" aria-hidden="true" />
              <span className="text-[9px] font-bold uppercase tracking-wider">Book</span>
            </button>
          </div>

          {/* 4. GST & Tax Tools Shortcut */}
          <button
            onClick={() => handleScrollTo('free-tools')}
            className="flex min-h-11 flex-col items-center justify-center gap-1 py-1 text-slate-300 transition-colors hover:text-white active:scale-95"
            title="GST calculator and compliance dates"
          >
            <Calculator className="h-4 w-4 text-brand-teal-on-dark" aria-hidden="true" />
            <span className="text-[10px] font-semibold tracking-tight">GST tools</span>
          </button>

          {/* 5. Executive Hub / Portals */}
          <button
            onClick={() => {
              warmUpClientPortal();
              setIsHubOpen(true);
            }}
            className="flex min-h-11 flex-col items-center justify-center gap-1 py-1 text-slate-300 transition-colors hover:text-white active:scale-95"
            title="Client and admin portals"
            aria-expanded={isHubOpen}
          >
            <div className="relative">
              <ShieldCheck className="h-4 w-4 text-brand-teal-on-dark" aria-hidden="true" />
              <span className="absolute -top-1 -right-1 h-1.5 w-1.5 rounded-full bg-brand-teal-on-dark" aria-hidden="true" />
            </div>
            <span className="text-[10px] font-semibold tracking-tight">Portals</span>
          </button>

        </div>
      </nav>

      {/* Slide-Up Mobile Quick Hub Sheet */}
      {isHubOpen && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end md:hidden" role="dialog" aria-modal="true" aria-label="Portals and access">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-navy-950/80 backdrop-blur-md transition-opacity"
            onClick={() => setIsHubOpen(false)}
            aria-hidden="true"
          />

          {/* Bottom Sheet Card */}
          <div ref={hubRef} tabIndex={-1} className="jas-dark relative z-10 max-h-[85vh] space-y-4 overflow-y-auto rounded-t-2xl border-t border-navy-500 bg-navy-850 p-5 pb-8 text-white shadow-2xl">
            
            {/* Sheet Handle & Header */}
            <div className="flex items-center justify-between pb-3 border-b border-navy-600">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl border border-white/15 bg-white/10 flex items-center justify-center text-brand-teal-on-dark font-bold text-xs">
                  JAS
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white font-display">
                    Executive Portals &amp; Practice Desk
                  </h4>
                  <span className="text-[10px] text-brand-teal-on-dark">
                    Jha Accounting Solutions
                  </span>
                </div>
              </div>

              <button
                onClick={() => setIsHubOpen(false)}
                className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
                aria-label="Close Portals Hub"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Quick Portals Row */}
            <div className="space-y-2">
              <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-slate-300">
                Security &amp; Software Portals
              </span>

              {/* Admin CMS Button */}
              <button
                onClick={() => {
                  setIsHubOpen(false);
                  onOpenAdminPortal?.();
                }}
                className="flex w-full items-center justify-between rounded-xl border border-brand-teal/40 bg-navy-800 p-3.5 text-left transition-colors hover:bg-navy-700"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl border border-white/15 bg-white/10 flex items-center justify-center text-brand-teal-on-dark shrink-0">
                    <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-white font-display">Executive Admin CMS</span>
                      <span className="px-1.5 py-0.2 rounded text-[9px] bg-white/10 text-brand-teal-on-dark font-bold">
                        Whitelisted
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-300 font-sans block mt-0.5">
                      Email &amp; password administrator login
                    </span>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-brand-teal-on-dark" aria-hidden="true" />
              </button>

              {/* Client Portal Button */}
              <button
                onClick={() => {
                  setIsHubOpen(false);
                  onOpenClientPortal?.();
                }}
                className="flex w-full items-center justify-between rounded-xl border border-navy-500 bg-navy-850 p-3.5 text-left transition-colors hover:bg-navy-700"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-slate-700/50 flex items-center justify-center text-slate-300 shrink-0">
                    <UserIcon className="h-5 w-5 text-brand-teal-on-dark" aria-hidden="true" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-white font-display block">Client Service Portal</span>
                    <span className="text-[10px] text-slate-300 font-sans block mt-0.5">
                      Opens dedicated client portal website
                    </span>
                  </div>
                </div>
                <ExternalLink className="h-4 w-4 text-slate-300" aria-hidden="true" />
              </button>
            </div>

            {/* Quick Section Shortcuts */}
            <div className="space-y-2 pt-1">
              <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-slate-300">
                Quick Navigation &amp; Checklists
              </span>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  onClick={() => handleScrollTo('required-documents')}
                  className="flex items-center gap-2 rounded-xl border border-navy-600 bg-navy-900 p-3 text-left text-slate-200 transition-colors hover:bg-navy-800"
                >
                  <FileText className="w-4 h-4 text-brand-teal-on-dark shrink-0" />
                  <span className="text-[11px] font-semibold">Docs Checklist</span>
                </button>

                <button
                  onClick={() => handleScrollTo('free-tools')}
                  className="flex items-center gap-2 rounded-xl border border-navy-600 bg-navy-900 p-3 text-left text-slate-200 transition-colors hover:bg-navy-800"
                >
                  <Calculator className="w-4 h-4 text-brand-teal-on-dark shrink-0" />
                  <span className="text-[11px] font-semibold">GST Calculator</span>
                </button>

                <button
                  onClick={() => handleScrollTo('gst-map')}
                  className="flex items-center gap-2 rounded-xl border border-navy-600 bg-navy-900 p-3 text-left text-slate-200 transition-colors hover:bg-navy-800"
                >
                  <MapPin className="w-4 h-4 text-brand-teal-on-dark shrink-0" />
                  <span className="text-[11px] font-semibold">India GST Rules</span>
                </button>

                <button
                  onClick={() => handleScrollTo('services')}
                  className="flex items-center gap-2 rounded-xl border border-navy-600 bg-navy-900 p-3 text-left text-slate-200 transition-colors hover:bg-navy-800"
                >
                  <Layers className="w-4 h-4 text-brand-teal-on-dark shrink-0" />
                  <span className="text-[11px] font-semibold">4 Practice Areas</span>
                </button>
              </div>
            </div>

            {/* Direct Partner Hotline Pill */}
            <div className="p-3 rounded-2xl bg-navy-900 border border-navy-600 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-brand-teal" />
                <span className="text-slate-200">Desk: {COMPANY_CONTENT.brand.primaryPhone}</span>
              </div>
              <a
                href={`tel:${COMPANY_CONTENT.brand.directMobileRaw}`}
                className="text-xs font-bold text-brand-teal-on-dark underline-offset-4 hover:underline"
              >
                Call Now
              </a>
            </div>

          </div>
        </div>
      )}
    </>
  );
};
