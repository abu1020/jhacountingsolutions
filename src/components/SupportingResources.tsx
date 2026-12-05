import React, { lazy, Suspense, useEffect, useState } from 'react';
import { ArrowUpRight, X } from 'lucide-react';

const Industries = lazy(() => import('./IndustriesAndOutsourcing').then(m => ({ default: m.IndustriesAndOutsourcing })));
const Map = lazy(() => import('./IndiaGstMap').then(m => ({ default: m.IndiaGstMap })));
const Documents = lazy(() => import('./RequiredDocumentsSection').then(m => ({ default: m.RequiredDocumentsSection })));
const Faq = lazy(() => import('./FaqAccordion').then(m => ({ default: m.FaqAccordion })));

type Resource = 'industries' | 'gst-map' | 'required-documents' | 'faq';

const choices: { id: Resource; label: string }[] = [
  { id: 'industries', label: 'Industries we support' },
  { id: 'gst-map', label: 'GST state information' },
  { id: 'required-documents', label: 'Document checklist' },
  { id: 'faq', label: 'Frequently asked questions' }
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

/** Resource panels that are also reachable as home-page anchors. */
const HASH_TARGETS = new Set<string>(['industries', 'gst-map', 'required-documents', 'documents', 'faq']);

export function SupportingResources() {
  const [selected, setSelected] = useState<Resource | null>(fromHash);

  useEffect(() => {
    const onHash = () => {
      // Opening another anchor (or the footer's links) must not leave a stale
      // panel open, so every hash change re-evaluates the panel exactly once.
      setSelected(fromHash());
    };
    const onAnchor = () => {
      const id = window.location.hash.slice(1).toLowerCase();
      if (HASH_TARGETS.has(id)) setSelected(fromHash());
    };
    window.addEventListener('hashchange', onHash);
    // A footer/section link that targets an already-selected hash only fires
    // `jas:anchor`, so the panel still opens where a hashchange cannot.
    window.addEventListener('jas:anchor', onAnchor);
    return () => {
      window.removeEventListener('hashchange', onHash);
      window.removeEventListener('jas:anchor', onAnchor);
    };
  }, []);

  return (
    <section className="jas-resources" aria-labelledby="resources-title">
      <div className="jas-wrap">
        <div className="jas-resources-heading">
          <div>
            <p className="jas-kicker"><span>05</span> Additional resources</p>
            <h2 id="resources-title">Need a little more detail?</h2>
          </div>
          <p>Explore these supporting resources when you need them.</p>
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
