// ============================================================
// GLOBAL STATE STORE (simulated backend with localStorage)
// Manages: user plan, pages, limits, and payment triggers
// ============================================================

import { PageConfig, Plan, User } from '../types';

// Plan limits configuration
export const PLAN_LIMITS: Record<Plan, number> = {
  free: 1,        // Free users can only have 1 active page
  starter: 30,    // Starter plan allows up to 30 pages
  agency: Infinity, // Agency plan is unlimited
};

// Check if user can create a new page based on their plan
export const canCreatePage = (user: User, pages: PageConfig[]): boolean => {
  const activePages = pages.filter(p => p.status === 'active').length;
  const limit = PLAN_LIMITS[user.plan];
  if (limit === Infinity) return true;
  return activePages < limit;
};

// Check if pixel/google tag can be configured
// FREE rule: only on the FIRST page (index 0)
// PREMIUM rule: always allowed
export const canConfigureTracking = (user: User, pageIndex: number): boolean => {
  if (user.plan !== 'free') return true;
  return pageIndex === 0;
};

const STORAGE_KEY = 'clonebuilder_pages_v2';
const USER_KEY = 'clonebuilder_user_v2';

export const DEFAULT_USER: User = {
  id: 'user_001',
  name: 'João Silva',
  username: 'joaosilva',
  email: 'joao@exemplo.com',
  plan: 'free',
  activePages: 0,
};

export const loadPages = (): PageConfig[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

export const savePages = (pages: PageConfig[]): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(pages));
};

export const loadUser = (): User => {
  try {
    const stored = localStorage.getItem(USER_KEY);
    return stored ? JSON.parse(stored) : DEFAULT_USER;
  } catch {
    return DEFAULT_USER;
  }
};

export const saveUser = (user: User): void => {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
};

export const createEmptyPage = (
  name: string,
  plan: Plan,
  slug: string,
  producerUrl: string,
  username: string
): PageConfig => ({
  id: `page_${Date.now()}`,
  name,
  slug,
  producerUrl,
  status: 'draft',
  plan,
  affiliateLinks: { mainLink: '', secondaryLink: '', globalLink: '' },
  detectedLinks: [],
  integrations: {
    metaPixel: '',
    googleTag: '',
    whatsappCountry: '55',
    whatsappNumber: '',
    whatsappMessage: '',
  },
  htmlContent: '',
  originalHtml: '',
  outputUrl: `https://${username}.siteraiz.com/${slug}`,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
});
