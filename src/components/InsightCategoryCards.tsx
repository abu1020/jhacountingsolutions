import React from 'react';
import {
  ArrowRight, BookOpenCheck, Briefcase, ReceiptText, Rocket
} from 'lucide-react';
import { INSIGHT_CATEGORIES, InsightCategory, categoryCountLabel } from '../data/insightCategories';
import { ScrollReveal } from './ScrollReveal';

const ICONS: Record<InsightCategory['iconName'], typeof Briefcase> = {
  tax: ReceiptText,
  startup: Rocket,
  bookkeeping: BookOpenCheck,
  case: Briefcase
};

interface Props {
  /** Article count per category id, so the card shows real content volume. */
  counts: Record<string, number>;
  onSelectCategory: (categoryId: InsightCategory['id']) => void;
}

/**
 * Four reading categories — 2 × 2 from 900px up, one column on phones.
 *
 * Each card is a real anchor to that category's landing page (/blog/<slug>)
 * so it can be opened in a new tab, shared or crawled; the click is upgraded to
 * client-side routing so the in-page back button and history stay correct.
 */
export const InsightCategoryCards: React.FC<Props> = ({ counts, onSelectCategory }) => (
  <div className="jas-cat-grid">
    {INSIGHT_CATEGORIES.map((category, index) => {
      const Icon = ICONS[category.iconName];
      const countLabel = categoryCountLabel(category, counts[category.id] ?? 0);

      return (
        <ScrollReveal key={category.id} delayMs={index * 70} className="h-full">
          <a
            className="jas-cat-card"
            href={`/blog/${category.slug}`}
            onClick={event => {
              // Let modified clicks (new tab / window) behave natively.
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
              event.preventDefault();
              onSelectCategory(category.id);
            }}
            aria-label={`${category.title} — open the ${category.title} reading category`}
          >
            <div className="jas-cat-card-top">
              <span className="jas-cat-icon" aria-hidden="true">
                <Icon size={19} strokeWidth={1.7} />
              </span>
              <span className="jas-cat-count">{countLabel}</span>
            </div>

            <h3>{category.title}</h3>
            <p className="jas-cat-desc">{category.description}</p>

            <ul className="jas-cat-topics">
              {category.topics.map(topic => (
                <li key={topic}>{topic}</li>
              ))}
            </ul>

            <span className="jas-cat-cta">
              <span>Read {category.title.toLowerCase()}</span>
              <ArrowRight size={15} aria-hidden="true" />
            </span>
          </a>
        </ScrollReveal>
      );
    })}
  </div>
);
