/**
 * Practice office hours — single source of truth.
 *
 * Monday to Saturday, 10:00 AM – 6:00 PM Indian Standard Time. Sunday closed.
 * IST is a fixed offset (UTC+05:30, no daylight saving), so the "currently
 * open" state can be computed without any timezone database or dependency.
 */
import { useEffect, useState } from 'react';

export const OFFICE_HOURS = {
  label: 'Office hours',
  weekdays: 'Monday to Saturday',
  time: '10:00 AM – 6:00 PM',
  timeZone: 'IST',
  sunday: 'Sunday: Closed',
  /** Compact single-line forms for dense UI (footer, mobile dock, cards). */
  shortDays: 'Mon – Sat',
  shortTime: '10:00 AM – 6:00 PM IST'
} as const;

const IST_OFFSET_MINUTES = 5 * 60 + 30;
const OPEN_MINUTE = 10 * 60; // 10:00
const CLOSE_MINUTE = 18 * 60; // 18:00

/** Today's date and minute-of-day in IST, derived from the UTC clock. */
function istParts(now: Date) {
  const utcMinutes = now.getUTCHours() * 60 + now.getUTCMinutes();
  const total = utcMinutes + IST_OFFSET_MINUTES;
  const dayShift = Math.floor(total / (24 * 60));
  const minuteOfDay = ((total % (24 * 60)) + 24 * 60) % (24 * 60);
  // getUTCDay() is 0 (Sunday) … 6 (Saturday); shift if IST has rolled to the next day.
  const day = (now.getUTCDay() + dayShift + 7) % 7;
  return { day, minuteOfDay };
}

/**
 * Whether the practice desk is currently open, in IST.
 * `now` is injectable so the behaviour can be tested deterministically.
 */
export function isOfficeOpen(now: Date = new Date()): boolean {
  const { day, minuteOfDay } = istParts(now);
  if (day === 0) return false; // Sunday
  return minuteOfDay >= OPEN_MINUTE && minuteOfDay < CLOSE_MINUTE;
}

/** Short status line, e.g. "Currently open" or "Currently closed". */
export function officeStatusLabel(now: Date = new Date()): string {
  return isOfficeOpen(now) ? 'Currently open' : 'Currently closed';
}

/**
 * Reassurance shown next to WhatsApp actions outside office hours. WhatsApp is
 * never disabled — the message simply sets an honest reply expectation.
 */
export const OFF_CLOCK_MESSAGE =
  'It is outside office hours right now, but you can still message us on WhatsApp — the team will reply during the next working hours (Mon–Sat, 10:00 AM – 6:00 PM IST).';

/**
 * Live open/closed state, re-evaluated every minute. Returns `null` until the
 * first client-side tick so server-rendered output never shows a stale state
 * that would then flip on hydration.
 */
export function useOfficeStatus(): boolean | null {
  const [open, setOpen] = useState<boolean | null>(null);

  useEffect(() => {
    const tick = () => setOpen(isOfficeOpen());
    tick();
    const id = window.setInterval(tick, 60_000);
    return () => window.clearInterval(id);
  }, []);

  return open;
}
