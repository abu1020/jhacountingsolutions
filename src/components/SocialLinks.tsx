import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Instagram, Send } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';

export const SOCIAL_PROFILES = {
  x: { label: 'X', url: 'https://x.com/Jhasolution' },
  instagram: { label: 'Instagram', url: 'https://www.instagram.com/jha.solution/' }
} as const;

type SocialKey = keyof typeof SOCIAL_PROFILES;

function XBrandMark() {
  return <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M18.901 1.153h3.68l-8.044 9.19L24 22.847h-7.406l-5.8-7.584-6.637 7.584H.474l8.6-9.83L0 1.153h7.594l5.243 6.932zM17.61 20.644h2.039L6.482 3.24H4.294z"/></svg>;
}

export function SocialLinks() {
  const [opening, setOpening] = useState<SocialKey | null>(null);
  const cancelButton = useRef<HTMLButtonElement>(null);
  const triggerButton = useRef<HTMLButtonElement | null>(null);
  const reducedMotion = useReducedMotion();

  const cancel = () => {
    setOpening(null);
    window.setTimeout(() => triggerButton.current?.focus(), 0);
  };

  useEffect(() => {
    if (!opening) return;
    cancelButton.current?.focus();
    const timer = window.setTimeout(
      () => window.location.assign(SOCIAL_PROFILES[opening].url),
      reducedMotion ? 200 : 1350
    );
    return () => window.clearTimeout(timer);
  }, [opening, reducedMotion]);

  useEffect(() => {
    if (!opening) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') cancel();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [opening]);

  const startRedirect = (social: SocialKey, event: React.MouseEvent<HTMLButtonElement>) => {
    triggerButton.current = event.currentTarget;
    setOpening(social);
  };
  const activeProfile = opening ? SOCIAL_PROFILES[opening] : null;
  const overlay = activeProfile && typeof document !== 'undefined' ? createPortal(
    <div className={`jas-social-transition jas-social-transition-${opening}`} role="dialog" aria-modal="true" aria-labelledby="jas-social-title" aria-describedby="jas-social-description" onKeyDown={event => { if (event.key === 'Tab') { event.preventDefault(); cancelButton.current?.focus(); } }}>
      <div className="jas-social-transition-card">
        <div className="jas-social-flight" aria-hidden="true">
          <span className="jas-social-flight-ring" />
          <span className="jas-social-flight-logo">
            {opening === 'instagram' ? <Instagram size={46} strokeWidth={1.7} /> : <XBrandMark />}
          </span>
          <span className="jas-social-plane"><Send size={27} strokeWidth={1.8} /></span>
        </div>
        <p className="jas-social-kicker">JHA · SOCIAL</p>
        <h2 id="jas-social-title">Opening {activeProfile.label}</h2>
        <p id="jas-social-description" className="jas-social-message">Taking you to our profile…</p>
        <button ref={cancelButton} type="button" className="jas-social-cancel" onClick={cancel}>Stay on this website</button>
      </div>
    </div>, document.body
  ) : null;

  return <>
    <div className="jas-social-links" aria-label="Follow Jha Accounting Solutions">
      <button type="button" onClick={event => startRedirect('x', event)} aria-label="Visit Jha Accounting Solutions on X">
        <XBrandMark /><span>X</span>
      </button>
      <button type="button" onClick={event => startRedirect('instagram', event)} aria-label="Visit Jha Accounting Solutions on Instagram">
        <Instagram aria-hidden="true" size={17} /><span>Instagram</span>
      </button>
    </div>
    {overlay}
  </>;
}
