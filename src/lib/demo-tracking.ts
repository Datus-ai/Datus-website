import { readCookieChoice } from '../cookie-consent/choice';
import type { Locale } from '../i18n/config';

type LeadMethod = 'website_demo_form' | 'enterprise_page_form' | 'enterprise_inquiry_dialog';
const LEAD_PAGES = new Set(['/book-a-demo/', '/zh/book-a-demo/', '/products/enterprise/', '/zh/products/enterprise/', '/pricing/', '/zh/pricing/']);

/** Call only after the receiver acknowledges a submission. Never pass form values. */
export function trackLeadRequest(locale: Locale, method: LeadMethod, path = window.location.pathname) {
  if (readCookieChoice()?.analytics !== true || !LEAD_PAGES.has(path)) return;
  const win = window as typeof window & { gtag?: (...args: unknown[]) => void; 'ga-disable-G-EPVCH78EZP'?: boolean };
  if (win['ga-disable-G-EPVCH78EZP'] || typeof win.gtag !== 'function') return;
  win.gtag('event', 'generate_lead', { method, page_path: path, locale, transport_type: 'beacon' });
}

/** Receiver acknowledgement, not a scheduled meeting or a completed sale. */
export function trackDemoRequest(locale: Locale) {
  trackLeadRequest(locale, 'website_demo_form', locale === 'zh' ? '/zh/book-a-demo/' : '/book-a-demo/');
}
