import { useEffect, useRef } from 'react';

/**
 * Shared dialog behaviour for every modal surface in the app:
 *
 *  - Escape closes (WCAG 2.1.1 keyboard escape hatch)
 *  - Body scroll is locked while open and restored on close
 *  - Tab / Shift+Tab cycle inside the panel (focus trap)
 *  - Focus returns to the element that opened the dialog on close
 *
 * Pair with role="dialog" aria-modal="true" aria-labelledby|aria-label on the
 * panel element.
 */
export function useDialog(
  isOpen: boolean,
  onClose: () => void,
  panelRef?: React.RefObject<HTMLElement | null>
): void {
  const previouslyFocused = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    previouslyFocused.current = document.activeElement as HTMLElement | null;

    const focusableSelector =
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

    const getFocusable = (): HTMLElement[] => {
      const root = panelRef?.current ?? document.body;
      return Array.from(root.querySelectorAll<HTMLElement>(focusableSelector)).filter(
        el => el.offsetParent !== null || el === document.activeElement
      );
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onClose();
        return;
      }
      if (event.key !== 'Tab') return;

      const node = panelRef?.current;
      if (!node) return;

      const focusable = getFocusable();
      if (focusable.length === 0) {
        event.preventDefault();
        node.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (event.shiftKey && (active === first || !node.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !node.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);

    // Move focus into the dialog on the next frame so entrance animations
    // do not fight the focus ring.
    const focusTimer = window.setTimeout(() => {
      const node = panelRef?.current;
      const target = getFocusable()[0] ?? node;
      target?.focus({ preventScroll: true });
    }, 30);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
      previouslyFocused.current?.focus?.({ preventScroll: true });
    };
  }, [isOpen, onClose, panelRef]);
}
