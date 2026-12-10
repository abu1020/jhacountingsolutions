import React, { lazy, Suspense, useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, BookOpen, FileText, Landmark, Scale, X } from 'lucide-react';

const Industries = lazy(() => import('./IndustriesAndOutsourcing').then(m => ({ default: m.IndustriesAndOutsourcing })));
const Map = lazy(() => import('./IndiaGstMap').then(m => ({ default: m.IndiaGstMap })));
const Documents = lazy(() => import('./RequiredDocumentsSection').then(m => ({ default: m.RequiredDocumentsSection })));
const Faq = lazy(() => import('./FaqAccordion').then(m => ({ default: m.FaqAccordion })));

type Resource = 'industries' | 'gst-map' | 'required-documents' | 'faq';

const choices: { id: Resource; label: string }[] = [
  { id: 'required-documents', label: 'Document checklist' },
  { id: 'gst-map', label: 'GST state information' },
  { id: 'industries', label: 'Industries we support' },
  { id: 'faq', label: 'Frequently asked questions' }
];

const notes = [
  { title: 'Tax updates', desc: 'Income tax and compliance changes that matter to businesses.', href: '/blog/tax-updates', icon: Scale },
  { title: 'GST updates', desc: 'GST return, reconciliation and rule updates in plain language.', href: '/blog', icon: Landmark },
  { title: 'Startup compliance', desc: 'Registration and early-stage compliance guidance for new businesses.', href: '/blog/startup-compliance', icon: FileText },
  { title: 'Bookkeeping guides', desc: 'Practical bookkeeping habits and record-keeping basics.', href: '/blog/bookkeeping-guides', icon: BookOpen },
  { title: 'Case studies', desc: 'Real-world examples of compliance and accounting support.', href: '/blog/case-studies', icon: FileText }
];

function fromHash(): Resource | null {
  if (typeof window === 'undefined') return null;
  const hash = window.location.hash.slice(1).toLowerCase();
  if (hash === 'documents') return 'required-documents';
  return choices.find(item => item.id === hash)?.id ?? null;
}

function ScrollToSelected({ selected }: { selected: Resource }) {
  useEffect(() => {
    if (fromHash() === selected) {
      document.getElementById(selected)?.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        block: 'start'
      });
    }
  }, [selected]);
  return null;
}

const HASH_TARGETS = new Set<string>(['industries', 'gst-map', 'required-documents', 'documents', 'faq', 'resources']);

export function SupportingResources() {
  const [selected, setSelected] = useState<Resource | null>(fromHash);

  useEffect(() => {
    const onHash = () => { setSelected(fromHash()); };
    const onAnchor = () => {
      const id = window.location.hash.slice(1).toLowerCase();
      if (HASH_TARGETS.has(id)) setSelected(fromHash());
    };
    window.addEventListener('hashchange', onHash);
    window.addEventListener('jas:anchor', onAnchor);
    return () => {
      window.removeEventListener('hashchange', onHash);
      window.removeEventListener('jas:anchor', onAnchor);
    };
  }, []);

  const goBlog = (href: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    window.history.pushState(null, '', href);
    window.dispatchEvent(new PopStateEvent('popstate'));
  };

  return (
    <section id="resources" className="jas-resources" aria-labelledby="resources-title">
      <div className="jas-wrap">
        <div className="jas-resources-heading">
          <div>
            <p className="jas-kicker"><span>05</span> Regulatory notes &amp; resources</p>
            <h2 id="resources-title">Useful guidance, <em>when you need it.</em></h2>
          </div>
          <p>Practical updates, checklists and reference tools to help you stay informed and prepared.</p>
        </div>

        <div className="jas-resource-links" style={{ marginBottom: '0.5rem' }}>
          {notes.map(({ title, href, icon: Icon }) => (
            <a
              key={title}
              href={href}
              onClick={goBlog(href)}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem', textDecoration: 'none' }}
            >
              <Icon size={15} aria-hidden="true" style={{ color: 'var(--jas-gold-deep)' }} />
              <span>{title}</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          ))}
          <button type="button" onClick={() => { window.history.pushState(null, '', '/blog'); window.dispatchEvent(new PopStateEvent('popstate')); }} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem', textDecoration: 'none', fontWeight: 700, background: 'none', border: 0, padding: 0, cursor: 'pointer', color: 'inherit', font: 'inherit' }}>
            View all insights <ArrowRight size={14} aria-hidden="true" />
          </button>
        </div>

        <div className="jas-resource-links">
          {choices.map(item => (
            <button
              key={item.id}
              aria-expanded={selected === item.id}
              aria-controls="resource-panel"
              onClick={() => setSelected(selected === item.id ? null : item.id)}
            >
              {item.label}
              <ArrowUpRight size={15} aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>

      {selected && (
        <div id="resource-panel" className="jas-resource-panel">
          <div className="jas-wrap">
            <div className="jas-tool-panel-top">
              <span>Supporting resource</span>
              <button onClick={() => setSelected(null)} type="button">
                <X size={14} aria-hidden="true" /> Close resource
              </button>
            </div>
          </div>
          <Suspense fallback={<p className="jas-wrap" role="status">Loading resource…</p>}>
            {selected === 'industries' && <Industries />}
            {selected === 'gst-map' && <Map />}
            {selected === 'required-documents' && <Documents />}
            {selected === 'faq' && <Faq />}
            <ScrollToSelected selected={selected} />
          </Suspense>
        </div>
      )}
    </section>
  );
}
