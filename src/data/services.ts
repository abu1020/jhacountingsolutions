/**
 * Services page — single source of truth.
 *
 * Everything on /services (benefits, packages, savings maths, catalogue and the
 * package terms) is derived from this file. No figures are duplicated in JSX,
 * and the enquiry enum in `src/lib/validations.ts` is generated from these same
 * lists so a package can never be offered without a matching enquiry value.
 *
 * Integrity rules kept from the rest of the site:
 *  - only work the practice actually performs is described;
 *  - government fees, statutory charges and third-party costs are always
 *    called out as separate from professional fees;
 *  - no approval, refund or timeline is promised anywhere.
 */

export type ServiceCategoryId =
  | 'gst'
  | 'income-tax'
  | 'tds-tcs'
  | 'accounting'
  | 'business-support';

export interface CatalogueItem {
  /** Stable id, used for anchors and keys. */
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

export interface StartBenefit {
  id: string;
  title: string;
  description: string;
  /** Rendered as a promotional badge when true. */
  free?: boolean;
  /** Shown in the small print beneath a FREE badge. */
  note?: string;
}

export interface CompliancePackage {
  id: 'monthly' | 'quarterly' | 'yearly';
  name: string;
  /** Price in whole rupees. */
  price: number;
  months: number;
  billingLabel: string;
  periodLabel: string;
  cta: string;
  badge?: string;
  summary: string;
  inclusions: string[];
  /** Card emphasis: standard, savings or featured. */
  emphasis: 'standard' | 'savings' | 'featured';
}

/* -------------------------------------------------------------------------- */
/* Section 1 — Start your business                                            */
/* -------------------------------------------------------------------------- */

export const START_BUSINESS_BENEFITS: StartBenefit[] = [
  {
    id: 'gst-registration',
    title: 'GST Registration assistance',
    description:
      'We prepare and file your GST registration application, collate the document set and respond to departmental clarifications during processing.',
    free: true,
    note: 'Professional fee waived for eligible startup engagements. Statutory fees, if any, are payable separately.'
  },
  {
    id: 'income-tax-registration',
    title: 'Applicable Income Tax registration assistance',
    description:
      'PAN/TAN and other applicable income tax registration applications prepared and filed for your chosen business structure, where the structure requires them.',
    free: true,
    note: 'Subject to the structure you register. Government charges and third-party costs are not included.'
  },
  {
    id: 'initial-compliance',
    title: 'Initial business compliance guidance',
    description:
      'A plain-language walkthrough of the registrations, returns and deadlines that apply to your business once it is registered.'
  },
  {
    id: 'accounting-setup',
    title: 'Basic accounting setup guidance',
    description:
      'Guidance on bookkeeping structure, chart of accounts and document retention so your records start out clean rather than being rebuilt later.'
  },
  {
    id: 'gst-guidance',
    title: 'GST compliance guidance',
    description:
      'How the GST return cycle works for your turnover and scheme, what a valid tax invoice needs, and how input tax credit is tracked.'
  },
  {
    id: 'tax-documentation',
    title: 'Taxation and documentation guidance',
    description:
      'Which records to keep, for how long, and how they map to your periodic and annual tax filings.'
  },
  {
    id: 'consultation',
    title: 'Professional consultation',
    description:
      'A direct discussion with our team about structure, registration sequencing and the compliance calendar for your first year.'
  }
];

export const START_BUSINESS_PROMO =
  'Start your business with the right compliance foundation. Get eligible GST Registration and applicable Income Tax Registration assistance FREE when you engage our eligible business-startup service package.';

/**
 * Eligibility and scope conditions for the startup engagement. Kept next to the
 * benefits they qualify so the fine print is never separated from the offer.
 */
export const START_ELIGIBILITY = [
  'Applicable to individuals, proprietorships, startups and new businesses registering in India.',
  'Free registration assistance covers our professional fee for preparing and filing the application — the government fee, stamp duty and third-party charges remain payable by you.',
  'Eligible GST and applicable income tax registration assistance is included for one business entity within the agreed startup package.',
  'Scope is confirmed after we review your business type, documents and applicable registrations.'
];

export const START_BUSINESS_FINE_PRINT = [
  'Free registration assistance applies to professional fees for eligible business-startup engagements only. Government fees, statutory charges and third-party costs are payable separately at actuals.',
  'Eligibility depends on your business type, document availability and the engagement terms agreed before work begins.',
  'Registration approval and processing timelines rest with the concerned government department. We assist with the application and follow-up; we do not guarantee approval.'
];

export interface StartStep {
  title: string;
  description: string;
}

export const START_BUSINESS_STEPS: StartStep[] = [
  {
    title: 'Free consultation',
    description:
      'Tell us your business idea, expected turnover and structure. We confirm which registrations actually apply to you.'
  },
  {
    title: 'Eligibility and scope',
    description:
      'We check whether the free registration assistance applies to your case and agree the engagement scope in writing before any work starts.'
  },
  {
    title: 'Document collection',
    description:
      'A precise document checklist for your structure. You share the records; we verify the set before filing.'
  },
  {
    title: 'Application filing',
    description:
      'We prepare and file the applicable applications and respond to departmental clarifications during processing.'
  },
  {
    title: 'Accounting setup',
    description:
      'Books, invoice format and record-keeping are set up so the first return cycle is straightforward.'
  },
  {
    title: 'First compliance cycle',
    description:
      'You start with a clear calendar of GST, TDS and income tax obligations for the year ahead.'
  }
];

/* -------------------------------------------------------------------------- */
/* Section 2 — GST + Income Tax compliance packages                           */
/* -------------------------------------------------------------------------- */

/** Standard monthly price every longer package is compared against. */
export const MONTHLY_REFERENCE_PRICE = 2499;

export const COMPLIANCE_PACKAGES: CompliancePackage[] = [
  {
    id: 'monthly',
    name: 'Monthly Compliance',
    price: 2499,
    months: 1,
    billingLabel: 'Billed monthly',
    periodLabel: 'Month',
    cta: 'Choose Monthly Plan',
    summary: 'Pay as you go, with the full compliance scope every month.',
    emphasis: 'standard',
    inclusions: [
      'Applicable GST return preparation and filing',
      'GSTR-1 filing',
      'GSTR-3B filing',
      'Eligible annual GSTR-9 filing, where applicable',
      'Income Tax Return preparation and filing, subject to applicable filing requirements and annual scope',
      'Up to 3 eligible amendments free during the agreed engagement period',
      'Routine taxation and compliance guidance',
      'Basic GST and Income Tax compliance assistance'
    ]
  },
  {
    id: 'quarterly',
    name: 'Quarterly Compliance',
    price: 5999,
    months: 3,
    billingLabel: 'Billed quarterly',
    periodLabel: 'Quarter',
    cta: 'Choose Quarterly Plan',
    badge: 'Most chosen',
    summary: 'The same core scope, billed once a quarter at a lower monthly cost.',
    emphasis: 'savings',
    inclusions: [
      'Applicable GST return preparation and filing',
      'GSTR-1 filing',
      'GSTR-3B filing',
      'Eligible annual GSTR-9 filing, where applicable',
      'Income Tax Return preparation and filing, subject to applicable filing requirements and annual scope',
      'Up to 3 eligible amendments free during the agreed engagement period',
      'Routine taxation and compliance guidance',
      'Basic GST and Income Tax compliance assistance'
    ]
  },
  {
    id: 'yearly',
    name: 'Yearly Compliance',
    price: 19999,
    months: 12,
    billingLabel: 'Billed annually',
    periodLabel: 'Year',
    cta: 'Choose Yearly Plan',
    badge: 'Best value',
    summary: 'A full financial year of compliance on one agreed scope and one invoice.',
    emphasis: 'featured',
    inclusions: [
      'Applicable GST return preparation and filing',
      'GSTR-1 filing',
      'GSTR-3B filing',
      'Eligible annual GSTR-9 filing, where applicable',
      'Income Tax Return preparation and filing, subject to applicable filing requirements and annual scope',
      'Up to 3 eligible amendments free during the agreed engagement period',
      'Routine taxation and compliance guidance',
      'Basic GST and Income Tax compliance assistance'
    ]
  }
];

export interface PackagePricing {
  /** Price the client actually pays for the billing period. */
  price: number;
  /** Monthly price × number of months in the period. */
  regularPrice: number;
  savings: number;
  /** Savings as a percentage of the regular equivalent, one decimal. */
  discountPercent: number;
  months: number;
  perMonth: number;
}

/**
 * Savings are calculated, never typed in by hand, so the cards can never show
 * a number that disagrees with the headline price.
 */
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

export function formatRupees(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

/** Price shown on the enquiry summary and stored with the enquiry. */
export function packageEnquiryLabel(pkg: CompliancePackage): string {
  return `${pkg.name} package — ${formatRupees(pkg.price)} / ${pkg.periodLabel}`;
}

export const PACKAGE_SCOPE_NOTES = [
  'Prices above are professional fees for the stated scope, for eligible businesses with annual turnover below ₹1 crore.',
  'Government fees, late fees, interest, penalties, challans and third-party expenses are billed separately at actuals.',
  'The final scope is confirmed after reviewing your business type, GST registration status and filing frequency.'
];

/* -------------------------------------------------------------------------- */
/* Section 3 — Package terms                                                  */
/* -------------------------------------------------------------------------- */

export const PACKAGE_TERMS: { title: string; body: string }[] = [
  {
    title: 'Eligibility: turnover below ₹1 crore',
    body: 'These packages are intended for eligible businesses with annual turnover below ₹1 crore. Where turnover is higher, or where the business has multiple GSTINs, a separate scope and quotation is prepared.'
  },
  {
    title: 'Final scope confirmed after review',
    body: 'The final applicable service scope will be confirmed after reviewing the client’s business type, GST registration status and compliance requirements. Nothing in this page constitutes a binding scope until the engagement is confirmed in writing.'
  },
  {
    title: 'GST returns covered',
    body: 'GST returns include applicable GSTR-1 and GSTR-3B preparation and filing, at the frequency applicable to your registration.'
  },
  {
    title: 'GSTR-9 applicability',
    body: 'GSTR-9 is included only where applicable under the prevailing GST provisions and client eligibility. Where it is not applicable, no substitute service or credit is provided.'
  },
  {
    title: 'Income Tax Return scope',
    body: 'Income Tax Return preparation and filing are subject to the relevant financial year, tax category and agreed engagement scope. Additional entities, foreign income, audit requirements or litigation matters are quoted separately.'
  },
  {
    title: 'Three eligible amendments',
    body: 'Three eligible amendments are included free within the agreed package. Additional amendments may be chargeable after prior approval.'
  },
  {
    title: 'What counts as an amendment',
    body: 'Amendments must be clearly defined as eligible GST or business-registration detail amendments, as agreed before onboarding. This is not unlimited correction or unlimited return revision.'
  },
  {
    title: 'Government and third-party charges excluded',
    body: 'Government fees, late fees, interest, penalties, challans and third-party expenses are excluded unless explicitly stated otherwise. These are payable at actuals and are never absorbed into the package price.'
  },
  {
    title: 'Client records',
    body: 'The client must provide accurate records, invoices, bank information and other required documents on time. Filings are prepared on the information supplied.'
  },
  {
    title: 'Client-side delays',
    body: 'Any delay caused by incomplete documentation, incorrect information or client-side non-cooperation is outside the firm’s control, including where that delay results in statutory late fees or interest.'
  },
  {
    title: 'Payment terms',
    body: 'Package fees must be paid according to the selected billing period — monthly, quarterly or annually — before the billing period’s work begins.'
  },
  {
    title: 'Out-of-scope work',
    body: 'Services outside the stated package scope will be separately quoted and are undertaken only after written approval.'
  },
  {
    title: 'Validity and commencement',
    body: 'Annual and quarterly packages must clearly mention their validity and commencement date. The engagement period starts on the commencement date stated in the engagement letter, not on the date of enquiry.'
  },
  {
    title: 'No guarantees',
    body: 'No guaranteed tax refunds, tax savings, registration approvals or government processing timelines are promised. Outcomes depend on your facts and on the concerned department.'
  },
  {
    title: 'Statutory provisions prevail',
    body: 'Applicable statutory laws, rules, notifications and filing requirements will prevail over any promotional package description on this page.'
  }
];

/* -------------------------------------------------------------------------- */
/* Section 4 — Full service catalogue                                         */
/* -------------------------------------------------------------------------- */

export const SERVICE_CATALOGUE: ServiceCategory[] = [
  {
    id: 'gst',
    title: 'GST Services',
    blurb:
      'Registration through to annual returns, with input credit reconciled along the way.',
    iconName: 'Receipt',
    items: [
      { id: 'gst-registration', name: 'GST Registration', description: 'Application preparation, document collation and filing for a new GSTIN.' },
      { id: 'gst-return-filing', name: 'GST Return Filing', description: 'Periodic return preparation and filing based on your registered frequency.' },
      { id: 'gstr-1', name: 'GSTR-1', description: 'Outward supply statement prepared from your sales records and invoices.' },
      { id: 'gstr-3b', name: 'GSTR-3B', description: 'Summary return with the liability and input tax credit working.' },
      { id: 'gstr-2b', name: 'GSTR-2B ITC Reconciliation', description: 'Purchase register matched against GSTR-2B to trace missing and mismatched credit.' },
      { id: 'gstr-9', name: 'GSTR-9 and GSTR-9C, where applicable', description: 'Annual return and reconciliation statement, where the provisions apply to you.' },
      { id: 'gst-amendments', name: 'GST Amendments', description: 'Eligible amendments to registration and business details, as agreed.' },
      { id: 'gst-advisory', name: 'GST Advisory and Compliance Assistance', description: 'Applicability questions, invoice format review and notice support.' }
    ]
  },
  {
    id: 'income-tax',
    title: 'Income Tax Services',
    blurb:
      'Computation, filing and notice support for individuals and businesses.',
    iconName: 'Landmark',
    items: [
      { id: 'itr-individual', name: 'Individual ITR Filing', description: 'Return preparation and filing for salaried and individual assessees.' },
      { id: 'itr-business', name: 'Business Income Tax Return Filing', description: 'Returns for proprietorships, firms and companies as applicable.' },
      { id: 'tax-computation', name: 'Tax Computation', description: 'Total income, deductions and tax liability worked out before filing.' },
      { id: 'advance-tax', name: 'Advance Tax Calculation', description: 'Quarterly instalment estimates based on your projected income.' },
      { id: 'regime-assessment', name: 'Tax Regime Assessment', description: 'Old versus new regime compared on your actual numbers.' },
      { id: 'notice-assistance', name: 'Income Tax Notice Assistance', description: 'Reading the notice, preparing the response and filing it within the time allowed.' },
      { id: 'tax-compliance', name: 'Applicable Tax Compliance Assistance', description: 'Guidance on the other income tax obligations your situation attracts.' }
    ]
  },
  {
    id: 'tds-tcs',
    title: 'TDS & TCS Services',
    blurb:
      'Withholding compliance under Chapter XVII-B, from deduction to certificate.',
    iconName: 'FileCheck2',
    items: [
      { id: 'tds-return', name: 'Quarterly TDS Return Preparation', description: 'Forms 24Q, 26Q and 27Q prepared and filed as applicable.' },
      { id: 'tcs-return', name: 'TCS Return Preparation', description: 'Form 27EQ preparation and filing where tax is collected at source.' },
      { id: 'tds-reconciliation', name: 'TDS Reconciliation', description: 'Deductee-wise matching of deductions, challans and returns.' },
      { id: 'form-16', name: 'Form 16 / Form 16A Assistance', description: 'Certificate generation support and download from TRACES.' },
      { id: 'traces', name: 'TRACES Assistance', description: 'Portal access, correction statements and default resolution support.' },
      { id: 'tds-compliance', name: 'TDS Compliance', description: 'Section applicability, rate checks and periodic compliance review.' }
    ]
  },
  {
    id: 'accounting',
    title: 'Accounting & Bookkeeping',
    blurb:
      'Books that hold up at year end, prepared through the year rather than after it.',
    iconName: 'BookOpen',
    items: [
      { id: 'bookkeeping', name: 'Monthly Bookkeeping', description: 'Sales, purchase, expense and bank entries recorded every month.' },
      { id: 'ledger', name: 'Ledger Management', description: 'Ledger review, grouping corrections and balance confirmation.' },
      { id: 'bank-reconciliation', name: 'Bank Reconciliation', description: 'Bank statements matched to the books with differences explained.' },
      { id: 'trial-balance', name: 'Trial Balance Preparation', description: 'Periodic trial balance with schedules and review notes.' },
      { id: 'pl-statements', name: 'Profit & Loss Statements', description: 'Periodic profit and loss with comparatives for review.' },
      { id: 'balance-sheet', name: 'Balance Sheet Preparation', description: 'Year-end balance sheet finalisation with supporting schedules.' },
      { id: 'financial-records', name: 'Financial Record Management', description: 'A consistent filing and retention system for your financial records.' }
    ]
  },
  {
    id: 'business-support',
    title: 'Business & Registration Support',
    blurb:
      'The setup work that comes before the first return is ever filed.',
    iconName: 'Building2',
    items: [
      { id: 'proprietorship', name: 'Proprietorship Business Setup Assistance', description: 'Registration sequencing, documentation and first-year compliance calendar.' },
      { id: 'business-registration', name: 'Business Registration Assistance', description: 'Application preparation and filing for the registrations your structure needs.' },
      { id: 'startup-compliance', name: 'Startup Compliance Guidance', description: 'A practical view of the obligations a new business takes on.' },
      { id: 'pan-tan', name: 'Applicable PAN/TAN and tax registration assistance', description: 'Applications prepared and filed where your structure requires them.' },
      { id: 'documentation', name: 'Business Documentation Support', description: 'Invoice formats, engagement records and statutory document checklists.' }
    ]
  }
];

export const CATALOGUE_ITEM_COUNT = SERVICE_CATALOGUE.reduce(
  (total, category) => total + category.items.length,
  0
);

const CORE_SERVICE_NAMES = [
  'GST Compliance Services',
  'Income Tax Return and Computation',
  'TDS/TCS Quarterly Returns',
  'Bookkeeping and Accounting'
];

/** The startup engagement, used as an enquiry value and a CTA target. */
export const STARTUP_ENGAGEMENT = 'Business Startup Package';

/**
 * Every value the consultation modal can accept. Built from the catalogue so a
 * new service cannot be added to the page without also being selectable in the
 * enquiry form.
 */
export const SERVICE_INTEREST_VALUES: readonly string[] = [
  ...CORE_SERVICE_NAMES,
  STARTUP_ENGAGEMENT,
  ...COMPLIANCE_PACKAGES.map(pkg => packageEnquiryLabel(pkg)),
  ...SERVICE_CATALOGUE.flatMap(category => category.items.map(item => item.name))
];

export { CORE_SERVICE_NAMES };

/* -------------------------------------------------------------------------- */
/* Enquiry picker                                                             */
/* -------------------------------------------------------------------------- */

export interface ServicePickerOption {
  value: string;
  label: string;
  /** Short chip shown on the right of the row (price, category or route). */
  badge?: string;
  description?: string;
}

/**
 * Options for the consultation dropdown, grouped in the order a visitor is
 * likely to need them: startup help, compliance packages, the four core
 * practice areas, then the full catalogue.
 */
export const SERVICE_PICKER_OPTIONS: ServicePickerOption[] = [
  {
    value: STARTUP_ENGAGEMENT,
    label: 'Business Startup Package',
    badge: 'New business',
    description: 'Registrations, accounting setup and first-year compliance guidance'
  },
  ...COMPLIANCE_PACKAGES.map(pkg => ({
    value: packageEnquiryLabel(pkg),
    label: pkg.name,
    badge: `${formatRupees(pkg.price)} / ${pkg.periodLabel.toLowerCase()}`,
    description: pkg.summary
  })),
  ...CORE_SERVICE_NAMES.map(name => ({ value: name, label: name, badge: 'Core service' })),
  ...SERVICE_CATALOGUE.flatMap(category =>
    category.items.map(item => ({
      value: item.name,
      label: item.name,
      badge: category.title
    }))
  )
];
