/**
 * Centralized Firm Content & Business Data
 * Single Source of Truth for Jha Accounting Solutions
 * STRICT RULE: Advertises ONLY the 4 approved services:
 * 1. GST Compliance Services
 * 2. Income Tax Return and Computation
 * 3. TDS/TCS Quarterly Returns
 * 4. Bookkeeping and Accounting
 */

export const OFFICIAL_EMAIL = 'jhacountingsolutions@outlook.com';
export const SECONDARY_EMAIL = 'jhacountingsolutions@gmail.com';
export const CONTACT_EMAILS = [OFFICIAL_EMAIL, SECONDARY_EMAIL] as const;

export interface OfficeAddress {
  city: string;
  badge: string;
  address: string;
  phone: string;
  email: string;
  timing: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  shortDesc: string;
  fullDesc: string;
  iconName: string;
  features: string[];
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const COMPANY_CONTENT = {
  brand: {
    name: "Jha Accounting Solutions",
    shortName: "JAS",
    tagline: "Professional GST Compliance, Income Tax & Corporate Accounting",
    leadPartner: "Jha Accounting Solutions",
    leadPartnerTitle: "Accounting & tax support",
    primaryPhone: "+91 88828 60226",
    directMobileRaw: "+918882860226",
    primaryEmail: OFFICIAL_EMAIL,
    contactEmails: CONTACT_EMAILS,
    whatsappLink: `https://wa.me/918882860226?text=${encodeURIComponent(
      'Hello Jha Accounting Solutions, I would like to consult on accounting and tax compliance services.'
    )}`,
    addressSummary: "Online & Remote Accounting Practice Across India"
  },

  officeLocations: [
    {
      city: "Advisory & Practice Desk",
      badge: "Online & Remote",
      address: "Serving corporate and business clients across India with secure digital workflows.",
      phone: "+91 88828 60226",
      email: OFFICIAL_EMAIL,
      timing: "Mon - Sat: 10:00 AM - 6:00 PM (IST) · Sunday: Closed"
    }
  ] as OfficeAddress[],

  /**
   * SERVICE CATEGORIES - aligned to the firm's service catalogue.
   */
  services: [
    {
      id: "gst-services",
      title: "GST Services",
      shortDesc: "Registration, returns, reconciliations and annual GST compliance support.",
      fullDesc: "End-to-end GST support covering registration, periodic return filing, input tax credit reconciliation and annual GST statements as applicable.",
      iconName: "ReceiptIndianRupee",
      features: [
        "GST Registration",
        "GSTR-1 Filing",
        "GSTR-3B Filing",
        "GSTR-2B ITC Reconciliation",
        "GSTR-9 and GSTR-9C"
      ]
    },
    {
      id: "income-tax-services",
      title: "Income Tax Services",
      shortDesc: "ITR filing, tax computation and advance tax assistance for individuals and businesses.",
      fullDesc: "Income tax support including return preparation and filing, presumptive taxation, and advance tax computation under the Income-tax Act, 1961.",
      iconName: "Calculator",
      features: [
        "Individual ITR Filing",
        "Business ITR Filing",
        "ITR-4 Presumptive Taxation",
        "Advance Tax Assistance"
      ]
    },
    {
      id: "tds-tcs-services",
      title: "TDS & TCS Services",
      shortDesc: "Quarterly withholding-tax returns, certificates and TRACES assistance.",
      fullDesc: "Withholding tax compliance including quarterly TDS/TCS return preparation, deductee verification and assistance with Form 16/16A from TRACES.",
      iconName: "FileCheck2",
      features: [
        "Quarterly TDS Returns",
        "TCS Returns",
        "Form 16 / Form 16A",
        "TRACES-related assistance"
      ]
    },
    {
      id: "business-registration",
      title: "Business Registration",
      shortDesc: "Practical help with registrations and the compliance foundations of a new business.",
      fullDesc: "Support for new and growing businesses with registration and startup compliance so the essentials are in place from day one.",
      iconName: "Building2",
      features: [
        "GST Registration",
        "Business Setup Assistance",
        "Startup Compliance"
      ]
    },
    {
      id: "accounting-bookkeeping",
      title: "Accounting & Bookkeeping",
      shortDesc: "Clean records, reconciliations and clear financial reporting.",
      fullDesc: "Structured bookkeeping and accounting support to keep ledgers accurate, accounts reconciled and financial statements ready when you need them.",
      iconName: "BookOpen",
      features: [
        "Day-to-day Bookkeeping",
        "Ledger Reconciliation",
        "Bank Reconciliation",
        "Trial Balance Finalisation",
        "Financial Reporting"
      ]
    }
  ] as ServiceItem[],

  industries: [
    {
      title: "E-Commerce & Retail",
      description: "Regular purchase-to-GSTR-2B reconciliation, state-wise GST returns, and periodic ledger balancing for high-volume sales.",
      iconName: "ShoppingBag"
    },
    {
      title: "Technology & Software",
      description: "Quarterly TDS filings (Form 26Q/24Q), advance tax liability computation, and annual Income Tax return filing under Section 139.",
      iconName: "Rocket"
    },
    {
      title: "Manufacturing & Trading",
      description: "Vendor ledger reviews, Input Tax Credit verification between GSTR-2B and Purchase Registers, and annual GSTR-9/9C.",
      iconName: "Factory"
    },
    {
      title: "Professional Services",
      description: "TDS verification under Chapter XVII-B, annual ITR filing under Section 139, and finalisation of P&L and Balance Sheet.",
      iconName: "Briefcase"
    }
  ],

  faqs: [
    {
      question: "Which GST returns are prepared and filed for clients?",
      answer: "We handle the preparation and filing of monthly or quarterly GSTR-1 and GSTR-3B returns, as applicable to the client's turnover and scheme. In addition, we assist with annual GSTR-9 returns and GSTR-9C reconciliation statements."
    },
    {
      question: "How is Input Tax Credit (ITC) reconciliation performed?",
      answer: "We perform periodic reconciliation matching your Purchase Register with auto-populated GSTR-2B statements. This identifies missing vendor invoices, invoice mismatches, and timing differences to maintain accurate credit claims."
    },
    {
      question: "What income tax filing and computation services do you provide?",
      answer: "We handle the computation of total income, quarterly advance tax liability calculations under the Income-tax Act, 1961, and the preparation and filing of annual Income Tax Returns under Section 139."
    },
    {
      question: "Which TDS and TCS quarterly return forms are supported?",
      answer: "We verify deductee details and applicability under Chapter XVII-B and prepare quarterly TDS/TCS returns using Forms 24Q (salaries), 26Q (domestic payments), 27Q (non-resident payments), and 27EQ (TCS), as applicable. We also assist with downloading Form 16 and Form 16A certificates from TRACES."
    },
    {
      question: "What does the bookkeeping and accounting service entail?",
      answer: "Our bookkeeping service includes periodic ledger reviews and accounting-entry verification, trial balance review and finalisation, and the finalisation of the Balance Sheet, Profit and Loss Account, and Cash Flow Statement."
    },
    {
      question: "How do we get started with your accounting and compliance services?",
      answer: `Message us on WhatsApp at +91 88828 60226, or contact Jha Accounting Solutions at ${OFFICIAL_EMAIL} or ${SECONDARY_EMAIL}. The scope of deliverables is customized based on mutually agreed professional terms and your applicable requirements.`
    }
  ] as FaqItem[]
};
