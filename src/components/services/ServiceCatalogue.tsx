import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Building2,
  FileCheck2,
  Landmark,
  Layers,
  Receipt,
  Search
} from 'lucide-react';
import {
  CATALOGUE_ITEM_COUNT,
  SERVICE_CATALOGUE,
  ServiceCategory,
  ServiceCategoryId
} from '../../data/services';
import { whatsappLink, whatsappLinkForService, WHATSAPP_CTA } from '../../lib/whatsapp';

type CategoryIcon = React.ComponentType<{
  size?: number | string;
  strokeWidth?: number | string;
  'aria-hidden'?: boolean | 'true' | 'false';
}>;

const CATEGORY_ICONS: Record<ServiceCategory['iconName'], CategoryIcon> = {
  Receipt,
  Landmark,
  FileCheck2,
  BookOpen,
  Building2
};

type FilterId = ServiceCategoryId | 'all';

/**
 * Section 4 — the full catalogue. Every individual service stays available and
 * each row opens the same enquiry workflow with that service pre-selected.
 */
export const ServiceCatalogue: React.FC = () => {
  const [filter, setFilter] = useState<FilterId>('all');
  const [query, setQuery] = useState('');

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return SERVICE_CATALOGUE
      .filter(category => filter === 'all' || category.id === filter)
      .map(category => ({
        ...category,
        items: needle
          ? category.items.filter(
              item =>
                item.name.toLowerCase().includes(needle) ||
                item.description.toLowerCase().includes(needle)
            )
          : category.items
      }))
      .filter(category => category.items.length > 0);
  }, [filter, query]);

  const matchCount = visible.reduce((total, category) => total + category.items.length, 0);

  return (
    <section id="all-services" className="jas-catalogue jas-section" aria-labelledby="catalogue-title">
      <div className="jas-wrap">
        <div className="jas-section-heading">
          <div>
            <p className="jas-kicker">
              <span>04</span> Everything we do
            </p>
            <h2 id="catalogue-title">
              Individual services,
              <br />
              <em>by category</em>
            </h2>
          </div>
          <p>
            {CATALOGUE_ITEM_COUNT} services across five categories. Choose the exact work you need —
            or start from a package above and add to it.
          </p>
        </div>

        <div className="jas-catalogue-tools">
          <div className="jas-catalogue-filters" role="group" aria-label="Filter services by category">
            <button
              type="button"
              className={filter === 'all' ? 'is-active' : undefined}
              aria-pressed={filter === 'all'}
              onClick={() => setFilter('all')}
            >
              <Layers size={15} aria-hidden="true" />
              All services
              <span>{CATALOGUE_ITEM_COUNT}</span>
            </button>
            {SERVICE_CATALOGUE.map(category => {
              const Icon = CATEGORY_ICONS[category.iconName];
              return (
                <button
                  key={category.id}
                  type="button"
                  className={filter === category.id ? 'is-active' : undefined}
                  aria-pressed={filter === category.id}
                  onClick={() => setFilter(category.id)}
                >
                  <Icon size={15} aria-hidden="true" />
                  {category.title}
                  <span>{category.items.length}</span>
                </button>
              );
            })}
          </div>

          <label className="jas-catalogue-search" htmlFor="catalogue-search">
            <Search size={15} aria-hidden="true" />
            <input
              id="catalogue-search"
              type="search"
              value={query}
              onChange={event => setQuery(event.target.value)}
              placeholder="Search a service, e.g. GSTR-2B"
            />
          </label>
        </div>

        <p className="jas-catalogue-count" role="status">
          {matchCount} {matchCount === 1 ? 'service' : 'services'} shown
          {query.trim() ? ` for “${query.trim()}”` : ''}
        </p>

        {visible.length === 0 ? (
          <div className="jas-catalogue-empty">
            <p>No service matches that search.</p>
            <button
              type="button"
              className="jas-text-button"
              onClick={() => {
                setQuery('');
                setFilter('all');
              }}
            >
              Show all services <ArrowUpRight size={15} aria-hidden="true" />
            </button>
          </div>
        ) : (
          visible.map(category => {
            const Icon = CATEGORY_ICONS[category.iconName];
            return (
              <div key={category.id} className="jas-catalogue-category" id={`catalogue-${category.id}`}>
                <div className="jas-catalogue-head">
                  <span className="jas-catalogue-icon">
                    <Icon size={19} strokeWidth={1.7} aria-hidden="true" />
                  </span>
                  <div>
                    <h3>{category.title}</h3>
                    <p>{category.blurb}</p>
                  </div>
                  <span className="jas-catalogue-tag">{category.items.length} services</span>
                </div>
                <ul className="jas-catalogue-items">
                  {category.items.map(item => (
                    <li key={`${category.id}-${item.id}`}>
                      <a
                        href={whatsappLinkForService(item.name)}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${item.name} — chat on WhatsApp (opens in a new tab)`}
                      >
                        <span className="jas-catalogue-item-copy">
                          <strong>{item.name}</strong>
                          <span>{item.description}</span>
                        </span>
                        <ArrowUpRight size={16} aria-hidden="true" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })
        )}

        <div className="jas-catalogue-foot">
          <div>
            <span className="jas-catalogue-foot-kicker">Managing several clients?</span>
            <p>Bulk accounting and compliance work is discussed on WhatsApp with the practice desk.</p>
          </div>
          <div className="jas-catalogue-foot-actions">
            <a
              className="jas-button jas-button-dark"
              href={whatsappLink('bulk')}
              target="_blank"
              rel="noopener noreferrer"
            >
              {WHATSAPP_CTA.start} <ArrowUpRight size={15} aria-hidden="true" />
            </a>
            <a
              className="jas-text-button"
              href={whatsappLink('consultation')}
              target="_blank"
              rel="noopener noreferrer"
            >
              Ask about scope <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
