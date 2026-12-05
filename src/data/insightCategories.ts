/**
 * The four reading categories on "Regulatory notes, written plainly."
 *
 * These map the practice's existing article archive (and the approved
 * bookkeeping case scenarios) onto the four reader-facing categories. Nothing
 * here invents articles: `articles` is resolved from the real archive, and
 * `sections` only mirrors the headings already published in it.
 */
import type { BlogPost, BlogCategoryId } from './firmData';

export interface InsightCategory {
  id: BlogCategoryId;
  title: string;
  /** URL segment: /blog/<slug> */
  slug: string;
  description: string;
  /** Bulleted reading scope shown on the card. */
  topics: string[];
  /** Existing article categories (firmData `BlogPost.category`) in this group. */
  articleCategories: BlogPost['category'][];
  /** Case studies additionally surface the approved industry scenarios. */
  includesCaseStudies?: boolean;
  iconName: 'tax' | 'startup' | 'bookkeeping' | 'case';
  /** Singular noun for the item count, e.g. "note" or "case study". */
  unit: string;
  /** Plural form, where the obvious "+s" would be wrong. */
  unitPlural: string;
}

export const INSIGHT_CATEGORIES: InsightCategory[] = [
  {
    id: 'tax-updates',
    title: 'All Tax Updates',
    slug: 'tax-updates',
    description:
      'GST, income tax and TDS/TCS notes, with the statutory references and filing dates kept intact.',
    topics: [
      'GST updates and notifications',
      'Income Tax updates',
      'TDS/TCS changes',
      'Important compliance deadlines',
      'Regulatory notifications and amendments'
    ],
    articleCategories: ['GST Compliance', 'Income Tax', 'TDS & TCS'],
    iconName: 'tax',
    unit: 'note',
    unitPlural: 'notes'
  },
  {
    id: 'startup-compliance',
    title: 'Startup Compliance',
    slug: 'startup-compliance',
    description:
      'Registration sequencing and first-year compliance explained for new businesses and proprietors.',
    topics: [
      'Business registration guidance',
      'GST registration and compliance',
      'Income Tax compliance',
      'Essential statutory requirements',
      'Startup compliance guides'
    ],
    articleCategories: [],
    iconName: 'startup',
    unit: 'note',
    unitPlural: 'notes'
  },
  {
    id: 'bookkeeping-guides',
    title: 'Bookkeeping Guides',
    slug: 'bookkeeping-guides',
    description:
      'Ledger discipline, reconciliation and financial finalisation, written as working guidance.',
    topics: [
      'Accounting fundamentals',
      'Practical bookkeeping guidance',
      'Ledger management',
      'Financial statements',
      'Accounting entries and reconciliation'
    ],
    articleCategories: ['Bookkeeping'],
    iconName: 'bookkeeping',
    unit: 'note',
    unitPlural: 'notes'
  },
  {
    id: 'case-studies',
    title: 'Case Studies',
    slug: 'case-studies',
    description:
      'Desk examples showing how a reconciliation, computation or filing problem was actually handled.',
    topics: [
      'Practical accounting examples',
      'GST compliance scenarios',
      'Income Tax case studies',
      'TDS calculation examples',
      'Business accounting situations'
    ],
    articleCategories: [],
    includesCaseStudies: true,
    iconName: 'case',
    unit: 'case study',
    unitPlural: 'case studies'
  }
];

/** Category ids that actually have at least one published article. */
export function categoriesWithArticles(articles: BlogPost[]): BlogCategoryId[] {
  return INSIGHT_CATEGORIES.filter(category =>
    category.articleCategories.some(articleCategory =>
      articles.some(article => article.category === articleCategory)
    )
  ).map(category => category.id);
}

/** Human count for a category, e.g. "3 notes" or "4 case studies". */
export function categoryCountLabel(category: InsightCategory, count: number): string {
  if (count === 0) return category.includesCaseStudies ? 'No case studies yet' : 'Briefing on request';
  return `${count} ${count === 1 ? category.unit : category.unitPlural}`;
}

/** Resolves a URL slug back to its category, or `null` when unknown. */
export function findCategoryBySlug(slug: string): InsightCategory | null {
  return INSIGHT_CATEGORIES.find(category => category.slug === slug) ?? null;
}
