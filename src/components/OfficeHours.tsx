import React from 'react';
import { Clock } from 'lucide-react';
import {
  OFFICE_HOURS,
  OFF_CLOCK_MESSAGE,
  officeStatusLabel,
  useOfficeStatus
} from '../lib/officeHours';

interface OfficeHoursProps {
  /** `card` is the full practice-information block, `inline` is one line. */
  variant?: 'inline' | 'card';
  /** Show the live "Currently open / closed" pill. */
  showStatus?: boolean;
  /** Reassurance line shown while the desk is closed. */
  showOffClockNote?: boolean;
  className?: string;
}

/**
 * Office hours, presented consistently everywhere they appear.
 *
 * The open/closed pill resolves on the client (IST), so the first paint is
 * always the plain schedule — never a wrong state that flips after hydration.
 */
export const OfficeHours: React.FC<OfficeHoursProps> = ({
  variant = 'inline',
  showStatus = true,
  showOffClockNote = false,
  className = ''
}) => {
  const open = useOfficeStatus();
  const status = open === null ? null : officeStatusLabel();

  if (variant === 'inline') {
    return (
      <div className={`jas-hours ${className}`.trim()}>
        <p className="jas-hours-label">
          <Clock size={13} aria-hidden="true" />
          <span>{OFFICE_HOURS.label}</span>
        </p>
        <p className="jas-hours-line">
          {OFFICE_HOURS.weekdays} · {OFFICE_HOURS.time} {OFFICE_HOURS.timeZone}
        </p>
        <p className="jas-hours-line jas-hours-sunday">{OFFICE_HOURS.sunday}</p>
        {/* Rendered only once the IST clock has resolved, so the first paint
            never shows a status that is about to change. */}
        {showStatus && status && (
          <p className={`jas-hours-status${open ? ' is-open' : ''}`} aria-live="polite">
            <i aria-hidden="true" />
            {status}
          </p>
        )}
        {showOffClockNote && open === false && (
          <p className="jas-hours-note">{OFF_CLOCK_MESSAGE}</p>
        )}
      </div>
    );
  }

  return (
    <div className={`jas-hours-card ${className}`.trim()}>
      <div className="jas-hours-card-head">
        <span className="jas-hours-card-icon" aria-hidden="true">
          <Clock size={16} />
        </span>
        <div>
          <p className="jas-hours-card-title">{OFFICE_HOURS.label}</p>
          {showStatus && status && (
            <p className={`jas-hours-status${open ? ' is-open' : ''}`} aria-live="polite">
              <i aria-hidden="true" />
              {status}
            </p>
          )}
        </div>
      </div>

      <dl className="jas-hours-card-rows">
        <div>
          <dt>Monday – Saturday</dt>
          <dd>{OFFICE_HOURS.time} IST</dd>
        </div>
        <div>
          <dt>Sunday</dt>
          <dd>Closed</dd>
        </div>
      </dl>

      <p className="jas-hours-card-note">
        {open === false
          ? OFF_CLOCK_MESSAGE
          : 'WhatsApp messages are welcome at any time — we reply during working hours.'}
      </p>
    </div>
  );
};
