// ============================================================
// TYPE DEFINITIONS – CloneBuilder
// ============================================================

export type Plan = 'free' | 'starter' | 'agency';

// App view states
export type AppView = 'home' | 'cloner' | 'editor' | 'saved-pages';

// Cloner wizard steps
export type ClonerStep = 'paste-url' | 'replace-links' | 'done';

export interface User {
  id: string;
  name: string;
  username: string; // used for URL: username.siteraiz.com
  email: string;
  plan: Plan;
  activePages: number;
}

export interface AffiliateLinks {
  mainLink: string;
  secondaryLink: string;
  globalLink: string;
}

export interface Integrations {
  metaPixel: string;
  googleTag: string;
  whatsappCountry: string;
  whatsappNumber: string;
  whatsappMessage: string;
}

// Represents one detected link from the producer's page
export interface DetectedLink {
  id: string;
  originalUrl: string;         // e.g. "https://hotmart.com/produto/xyz"
  context: string;             // e.g. button text or surrounding text
  type: 'button' | 'anchor' | 'cta' | 'other';
  affiliateReplacement: string; // what the user sets to replace it
}

export interface PageConfig {
  id: string;
  name: string;
  slug: string;              // e.g. "minha-pagina" → username.siteraiz.com/minha-pagina
  producerUrl: string;       // original URL pasted by user
  status: 'active' | 'inactive' | 'draft';
  plan: Plan;
  affiliateLinks: AffiliateLinks;
  detectedLinks: DetectedLink[];  // links found in producer page
  integrations: Integrations;
  htmlContent: string;            // final cloned HTML with affiliate links applied
  originalHtml: string;           // raw scraped/pasted HTML (before substitution)
  outputUrl: string;              // generated output: username.siteraiz.com/slug
  createdAt: string;
  updatedAt: string;
}

export interface PlanDetails {
  id: Plan;
  name: string;
  price: string;
  priceValue: number;
  period: string;
  maxPages: number | 'unlimited';
  features: string[];
  color: string;
  popular?: boolean;
}
