/**
 * Centralized Firm Content & Business Data
 * Single Source of Truth for Jha Accounting Solutions.
 * Service/pricing catalogue is synced from the the master website (rishijha.vercel.app).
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
   * SERVICE CATEGORIES (exact from the master website (rishijha.vercel.app)).
   */
  services: [
    {
      id: "gst-services",
      title: "GST services",
      shortDesc: "Clear, consistent GST support for every stage of your business.",
      fullDesc: "Clear, consistent GST support for every stage of your business.",
      iconName: "ReceiptIndianRupee",
      features: [
        "GST Registration",
        "Monthly GSTR-1 & GSTR-3B",
        "GSTR-2B Reconciliation",
        "Annual GST Returns",
        "GST Amendments",
        "GST Compliance Assistance"
      ]
    },
    {
      id: "income-tax",
      title: "Income tax",
      shortDesc: "Thoughtful filing and tax support for individuals and businesses.",
      fullDesc: "Thoughtful filing and tax support for individuals and businesses.",
      iconName: "Calculator",
      features: [
        "Individual ITR Filing",
        "Business ITR Filing",
        "Tax Planning Assistance",
        "Advance Tax",
        "Income Tax Compliance"
      ]
    },
    {
      id: "accounting",
      title: "Accounting",
      shortDesc: "Reliable records and reporting that make your numbers easier to use.",
      fullDesc: "Reliable records and reporting that make your numbers easier to use.",
      iconName: "BookOpen",
      features: [
        "Bookkeeping",
        "Ledger Management",
        "Bank Reconciliation",
        "Trial Balance",
        "Profit & Loss Statements",
        "Balance Sheet Preparation"
      ]
    },
    {
      id: "other-compliances",
      title: "Other compliances",
      shortDesc: "Practical help with the recurring statutory work around your business.",
      fullDesc: "Practical help with the recurring statutory work around your business.",
      iconName: "ShieldCheck",
      features: [
        "TDS/TCS Returns",
        "Quarterly TDS Filing",
        "Form 16/16A Assistance",
        "Business Registration",
        "Other Applicable Statutory Compliance"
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
