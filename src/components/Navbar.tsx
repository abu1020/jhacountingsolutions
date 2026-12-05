import React, { useState, useEffect, useRef } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { warmUpClientPortal } from '../config/portal';
import { BulkRequestLink } from './BulkRequestLink';
import { BrandLogoMark } from './BrandLogoMark';

interface Props {
  currentView: string;
  onNavigate: (view: 'home'|'blog'|'services'|'analytics'|'404', sectionId?: string) => void;
  onOpenBookingModal: (service?: string) => void;
  onOpenAdminPortal?: () => void;
  onOpenClientPortal?: () => void;
}

type NavItem = { label: string; section: string };

/**
 * Home-page anchors. "Services" is deliberately not in this list: it is a
 * routed page (/services) rendered separately in both nav variants so it can
 * carry aria-current="page" and never compete with the home scroll-spy.
 */
const PRIMARY_NAV: NavItem[] = [
  { label: 'Why us', section: 'about' },
  { label: 'Our approach', section: 'process' },
  { label: 'Free tools', section: 'free-tools' },
  { label: 'Contact', section: 'contact' }
];

export const Navbar: React.FC<Props> = ({ currentView, onNavigate, onOpenBookingModal, onOpenAdminPortal, onOpenClientPortal }) => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Sticky header gains depth only after the hero starts leaving the viewport.
  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        setScrolled(window.scrollY > 8);
        frame = 0;
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  // Escape closes the mobile sheet and returns focus to its trigger.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  // Scroll-spy: the section crossing the middle of the viewport is marked
  // active so the header always shows where the reader is.
  useEffect(() => {
    if (currentView !== 'home') {
      setActiveSection('');
      return;
    }
    const targets = PRIMARY_NAV
      .map(item => document.getElementById(item.section))
      .filter((el): el is HTMLElement => Boolean(el));
    if (targets.length === 0) return;

    const observer = new IntersectionObserver(
      entries => {
        const visible = entries
          .filter(entry => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) setActiveSection(visible.target.id);
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: [0, 0.25, 0.5, 1] }
    );
    targets.forEach(target => observer.observe(target));
    return () => observer.disconnect();
  }, [currentView]);

  const go = (section?: string, view: 'home' | 'blog' | 'services' = 'home') => {
    setOpen(false);
    onNavigate(view, section);
  };

  const onServices = currentView === 'services';

  const warmPortal = () => { warmUpClientPortal(); };

  return (
    <header className={`jas-header${scrolled ? ' is-scrolled' : ''}`}>
      <div className="jas-nav jas-wrap">
        <button className="jas-brand" onClick={() => go()} aria-label="Jha Accounting Solutions — home">
          <BrandLogoMark />
          <span>JHA <small>ACCOUNTING SOLUTIONS</small></span>
        </button>

        <nav className="jas-desktop-nav" aria-label="Main navigation">
          <button
            onClick={() => go(undefined, 'services')}
            className={onServices ? 'is-active' : undefined}
            aria-current={onServices ? 'page' : undefined}
          >
            Services
          </button>
          <button
            onClick={() => go('about')}
            className={activeSection === 'about' && !onServices ? 'is-active' : undefined}
            aria-current={activeSection === 'about' && !onServices ? 'location' : undefined}
          >
            Why us
          </button>
          <BulkRequestLink className="jas-bulk-nav" label="Bulk clients" />
          {PRIMARY_NAV.slice(1).map(item => (
            <button
              key={item.section}
              onClick={() => go(item.section)}
              className={!onServices && activeSection === item.section ? 'is-active' : undefined}
              aria-current={!onServices && activeSection === item.section ? 'location' : undefined}
            >
              {item.label}
            </button>
          ))}
          <button
            onClick={() => go('blog', 'blog')}
            className={currentView === 'blog' ? 'is-active' : undefined}
            aria-current={currentView === 'blog' ? 'page' : undefined}
          >
            Insights
          </button>
        </nav>

        <div className="jas-nav-actions">
          <button className="jas-client" onMouseEnter={warmPortal} onFocus={warmPortal} onClick={onOpenClientPortal}>
            Client portal <ArrowUpRight size={14} aria-hidden="true" />
          </button>
          <button className="jas-nav-cta" onClick={() => onOpenBookingModal()}>
            Let’s talk <ArrowUpRight size={16} aria-hidden="true" />
          </button>
        </div>

        <button
          ref={toggleRef}
          className="jas-menu-toggle"
          onClick={() => setOpen(value => !value)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="mobile-menu"
        >
          {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
        </button>
      </div>

      {open && (
        <nav id="mobile-menu" className="jas-mobile-nav" aria-label="Mobile navigation">
          <button
            onClick={() => go(undefined, 'services')}
            aria-current={onServices ? 'page' : undefined}
          >
            Services
          </button>
          {PRIMARY_NAV.map(item => (
            <button
              key={item.section}
              onClick={() => go(item.section)}
              aria-current={!onServices && activeSection === item.section ? 'location' : undefined}
            >
              {item.label}
            </button>
          ))}
          <button onClick={() => go('blog', 'blog')}>Insights</button>
          <BulkRequestLink className="jas-bulk-mobile" label="Bulk clients" onClick={() => setOpen(false)} />
          <button onMouseEnter={warmPortal} onFocus={warmPortal} onClick={() => { setOpen(false); onOpenClientPortal?.(); }}>
            Client portal
          </button>
          <button onClick={() => { setOpen(false); onOpenAdminPortal?.(); }}>Admin portal</button>
          <button className="jas-nav-cta" onClick={() => { setOpen(false); onOpenBookingModal(); }}>
            Book a consultation <ArrowUpRight size={16} aria-hidden="true" />
          </button>
        </nav>
      )}
    </header>
  );
};
