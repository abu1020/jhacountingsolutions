/**
 * MASTER SERVICE & PRICING CATALOGUE — synced from rishijha.vercel.app.
 *
 * SINGLE SOURCE OF TRUTH for the Jha Accounting Solutions website.
 * Names, prices, billing cycles, inclusions and service items MUST match the
 * the master website (rishijha.vercel.app) exactly. Do not invent or reprice.
 *
 * The canonical data lives in ./catalogue.json (also published as /catalogue.json
 * for shared-config consumption). This module provides typed access + helpers.
 */
import catalogue from './catalogue.json';

export interface ServiceGroup {
  number: string;
  title: string;
  intro: string;
  items: string[];
}

export type BasicCycle = 'monthly' | 'quarterly' | 'yearly';
export type AdvancedCycle = 'monthly' | 'yearly';

export interface BasicPlanData {
  id: 'basic';
  kicker: string;
  badge: string;
  name: string;
  nameLines: [string, string];
  description: string;
  suitabilityLabel: string;
  suitability: string;
  prices: Record<BasicCycle, number>;
  savings: Record<BasicCycle, number>;
  yearlyMonthlyEquivalent: number;
  inclusions: string[];
  cta: string;
  foot: string;
}

export interface AdvancedPlanData {
  id: 'advanced';
  kicker: string;
  badge: string;
  name: string;
  nameLines: [string, string];
  description: string;
  suitabilityLabel: string;
  suitability: string;
  prices: Record<AdvancedCycle, number>;
  savings: Record<AdvancedCycle, number>;
  yearlyMonthlyEquivalent: number;
  yearlyMonthlyRateNote: string;
  inclusions: string[];
  cta: string;
  foot: string;
}

export interface CustomPlanData {
  id: 'custom';
  kicker: string;
  nameLines: [string, string, string];
  description: string;
  priceLabel: string;
  priceValue: string;
  priceNote: string;
  inclusionsLabel: string;
  inclusions: string[];
  cta: string;
  foot: string;
}

/* -------------------------------------------------------------------------- */
/* CATALOGUE (from JSON — single source of truth)                              */
/* -------------------------------------------------------------------------- */

export const CATALOGUE_SOURCE = catalogue.source;
export const CATALOGUE_SYNCED_AT = catalogue.syncedAt;

export const SERVICE_GROUPS: ServiceGroup[] = catalogue.serviceGroups as unknown as ServiceGroup[];

export const BASIC_PLAN: BasicPlanData = catalogue.plans.basic as unknown as BasicPlanData;
export const ADVANCED_PLAN: AdvancedPlanData = catalogue.plans.advanced as unknown as AdvancedPlanData;
export const CUSTOM_PLAN: CustomPlanData = catalogue.plans.custom as unknown as CustomPlanData;

export const PLAN_DISCLAIMER: string = catalogue.disclaimer;
export const PLAN_SUPPORT_NOTE: string = catalogue.supportNote;

/* -------------------------------------------------------------------------- */
/* Helpers                                                                     */
/* -------------------------------------------------------------------------- */

export function formatRupees(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

/* -------------------------------------------------------------------------- */
/* Backward-compatible exports (kept for type/import compat)                    */
/* -------------------------------------------------------------------------- */

export const MONTHLY_REFERENCE_PRICE = BASIC_PLAN.prices.monthly;

export type BillingCycle = 'monthly' | 'quarterly' | 'yearly';

/**
 * Values accepted by enquiry/contact forms. Includes master plan names,
 * master service group names, master service item names, and the contact
 * form options used on the website.
 */
export const SERVICE_INTEREST_VALUES: readonly string[] = [
  // Plans (master)
  BASIC_PLAN.name,
  `${BASIC_PLAN.name} (Monthly)`,
  `${BASIC_PLAN.name} (Quarterly)`,
  `${BASIC_PLAN.name} (Yearly)`,
  ADVANCED_PLAN.name,
  `${ADVANCED_PLAN.name} (Monthly)`,
  `${ADVANCED_PLAN.name} (Yearly)`,
  'Custom business solution',
  // Contact form options (aligned to master)
  'GST compliance',
  'Income tax',
  'Accounting & bookkeeping',
  'TDS/TCS returns',
  'Business registration',
  'Something else',
  // Service group names
  ...SERVICE_GROUPS.map(g => g.title),
  // Individual service items
  ...SERVICE_GROUPS.flatMap(g => g.items),
  // Compatibility labels (legacy enquiry values that may exist in stored records)
  `Monthly Compliance package — ${formatRupees(BASIC_PLAN.prices.monthly)} / Month`,
  `Quarterly Compliance package — ${formatRupees(BASIC_PLAN.prices.quarterly)} / Quarter`,
  `Yearly Compliance package — ${formatRupees(BASIC_PLAN.prices.yearly)} / Year`,
  'GST + Income Tax package'
];

/**
 * Legacy catalogue exports kept for the /services page catalogue component.
 * The catalogue now mirrors the 4 master service groups from the master site.
 */
export type ServiceCategoryId = 'gst' | 'income-tax' | 'accounting' | 'other-compliances';

export interface CatalogueItem {
  id: string;
  name: string;
  description: string;
}

export interface ServiceCategory {
  id: ServiceCategoryId;
  title: string;
  blurb: string;
  iconName: 'Receipt' | 'Landmark' | 'FileCheck2' | 'BookOpen' | 'Building2';
  items: CatalogueItem[];
}

function slugify(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

export const SERVICE_CATALOGUE: ServiceCategory[] = [
  {
    id: 'gst',
    title: SERVICE_GROUPS[0].title,
    blurb: SERVICE_GROUPS[0].intro,
    iconName: 'Receipt',
    items: SERVICE_GROUPS[0].items.map(name => ({ id: slugify(name), name, description: name }))
  },
  {
    id: 'income-tax',
    title: SERVICE_GROUPS[1].title,
    blurb: SERVICE_GROUPS[1].intro,
    iconName: 'Landmark',
    items: SERVICE_GROUPS[1].items.map(name => ({ id: slugify(name), name, description: name }))
  },
  {
    id: 'accounting',
    title: SERVICE_GROUPS[2].title,
    blurb: SERVICE_GROUPS[2].intro,
    iconName: 'BookOpen',
    items: SERVICE_GROUPS[2].items.map(name => ({ id: slugify(name), name, description: name }))
  },
  {
    id: 'other-compliances',
    title: SERVICE_GROUPS[3].title,
    blurb: SERVICE_GROUPS[3].intro,
    iconName: 'FileCheck2',
    items: SERVICE_GROUPS[3].items.map(name => ({ id: slugify(name), name, description: name }))
  }
];

export const CATALOGUE_ITEM_COUNT = SERVICE_CATALOGUE.reduce((t, c) => t + c.items.length, 0);

export const PACKAGE_SCOPE_NOTES = [PLAN_DISCLAIMER];

export const PACKAGE_TERMS: { title: string; body: string }[] = [
  { title: 'Plan suitability', body: PLAN_DISCLAIMER.split('. Prices shown')[0] + '.' },
  { title: 'Prices', body: 'Prices shown in Indian rupees.' }
];
