import React from 'react';

interface Stat {
  label: string;
  value: string;
}

interface Props {
  kicker: string;
  title: React.ReactNode;
  lede: string;
  stats: Stat[];
  actions: React.ReactNode;
  aside: React.ReactNode;
}

/**
 * Shared page header for secondary routes (currently /services). Uses the same
 * ivory + sage wash as the home hero so the brand reads continuously, but with
 * a shorter, page-level rhythm.
 */
export const PageHero: React.FC<Props> = ({ kicker, title, lede, stats, actions, aside }) => (
  <section className="jas-page-hero" aria-labelledby="services-page-title">
    <div className="jas-wrap jas-page-hero-grid">
      <div className="jas-page-hero-copy">
        <p className="jas-kicker">
          <span aria-hidden="true">01</span> {kicker}
        </p>
        <h1 id="services-page-title">{title}</h1>
        <p className="jas-page-hero-lede">{lede}</p>
        <div className="jas-page-hero-actions">{actions}</div>
        <dl className="jas-page-hero-stats">
          {stats.map(stat => (
            <div key={stat.label}>
              <dt>{stat.label}</dt>
              <dd>{stat.value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="jas-page-hero-aside">{aside}</div>
    </div>
  </section>
);
