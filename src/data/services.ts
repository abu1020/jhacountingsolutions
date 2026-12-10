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

export const SERVICE_GROUPS: ServiceGroup[] = catalogue.serviceGroups as ServiceGroup[];

export const BASIC_PLAN: BasicPlanData = catalogue.plans.basic as BasicPlanData;
export const ADVANCED_PLAN: AdvancedPlanData = catalogue.plans.advanced as AdvancedPlanData;
export const CUSTOM_PLAN: CustomPlanData = catalogue.plans.custom as CustomPlanData;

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

export interface CompliancePackage {
  id: 'monthly' | 'quarterly' | 'yearly';
  name: string;
  price: number;
  months: number;
  billingLabel: string;
  periodLabel: string;
  cta: string;
  badge?: string;
  summary: string;
  inclusions: string[];
  emphasis: 'standard' | 'savings' | 'featured';
}

export const COMPLIANCE_PACKAGES: CompliancePackage[] = [
  {
    id: 'monthly',
    name: 'Monthly Compliance',
    price: BASIC_PLAN.prices.monthly,
    months: 1,
    billingLabel: 'Billed monthly',
    periodLabel: 'Month',
    cta: 'Choose Monthly Plan',
    summary: 'Pay as you go, with the full compliance scope every month.',
    emphasis: 'standard',
    inclusions: BASIC_PLAN.inclusions
  },
  {
    id: 'quarterly',
    name: 'Quarterly Compliance',
    price: BASIC_PLAN.prices.quarterly,
    months: 3,
    billingLabel: 'Billed quarterly',
    periodLabel: 'Quarter',
    cta: 'Choose Quarterly Plan',
    badge: 'Most chosen',
    summary: 'The same core scope, billed once a quarter at a lower monthly cost.',
    emphasis: 'savings',
    inclusions: BASIC_PLAN.inclusions
  },
  {
    id: 'yearly',
    name: 'Yearly Compliance',
    price: BASIC_PLAN.prices.yearly,
    months: 12,
    billingLabel: 'Billed annually',
    periodLabel: 'Year',
    cta: 'Choose Yearly Plan',
    badge: 'Best value',
    summary: 'A full financial year of compliance on one agreed scope and one invoice.',
    emphasis: 'featured',
    inclusions: BASIC_PLAN.inclusions
  }
];

export interface PackagePricing {
  price: number;
  regularPrice: number;
  savings: number;
  discountPercent: number;
  months: number;
  perMonth: number;
}

export function getPackagePricing(pkg: CompliancePackage): PackagePricing {
  const regularPrice = MONTHLY_REFERENCE_PRICE * pkg.months;
  const savings = Math.max(regularPrice - pkg.price, 0);
  return {
    price: pkg.price,
    regularPrice,
    savings,
    discountPercent: regularPrice > 0 ? Math.round((savings / regularPrice) * 1000) / 10 : 0,
    months: pkg.months,
    perMonth: Math.round(pkg.price / pkg.months)
  };
}

export function packageEnquiryLabel(pkg: CompliancePackage): string {
  return `${pkg.name} package — ${formatRupees(pkg.price)} / ${pkg.periodLabel}`;
}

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
  'Monthly Compliance package — ₹2,499 / Month',
  'Quarterly Compliance package — ₹5,999 / Quarter',
  'Yearly Compliance package — ₹19,999 / Year',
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

export const PACKAGE_SCOPE_NOTES = [
  'Plan suitability and final scope are confirmed after understanding your business requirements.',
  'Prices shown in Indian rupees.'
];

export const PACKAGE_TERMS: { title: string; body: string }[] = [
  { title: 'Plan suitability', body: 'Plan suitability and final scope are confirmed after understanding your business requirements.' },
  { title: 'Prices', body: 'Prices shown in Indian rupees.' }
];

/* Legacy startup exports kept as no-op/empty for compatibility if imported. */
export const STARTUP_ENGAGEMENT = 'Custom business solution';
export const START_BUSINESS_BENEFITS: { id: string; title: string; description: string; free?: boolean; note?: string }[] = [];
export const START_BUSINESS_PROMO = '';
export const START_ELIGIBILITY: string[] = [];
export const START_BUSINESS_FINE_PRINT: string[] = [];
export const START_BUSINESS_STEPS: { title: string; description: string }[] = [];
