import React from 'react';
import { ArrowLeft, BarChart3 } from 'lucide-react';

interface AnalyticsDashboardProps {
  /** Returns to the public site through the SPA router (no document reload). */
  onReturn?: () => void;
}

/** No analytics provider is connected to this view. Never present demo figures as real data. */
export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ onReturn }) => (
  <section className="min-h-[60vh] bg-brand-ivory py-24 px-6 text-navy-850">
    <div className="max-w-3xl mx-auto">
      <BarChart3 className="w-8 h-8 mb-6" aria-hidden="true" />
      <p className="text-xs uppercase tracking-widest font-bold text-brand-teal">Practice analytics</p>
      <h1 className="text-4xl font-display font-bold mt-3">Analytics are not connected</h1>
      <p className="mt-5 text-base leading-relaxed text-slate-600">This page does not currently have a verified analytics data source. No visitor or conversion figures are displayed until one is configured.</p>
      {onReturn ? (
        <button
          type="button"
          onClick={onReturn}
          className="mt-8 inline-flex items-center gap-2 underline font-semibold"
        >
          <ArrowLeft size={15} aria-hidden="true" /> Return to the website
        </button>
      ) : (
        <a href="/" className="mt-8 inline-flex items-center gap-2 underline font-semibold">
          <ArrowLeft size={15} aria-hidden="true" /> Return to the website
        </a>
      )}
    </div>
  </section>
);
