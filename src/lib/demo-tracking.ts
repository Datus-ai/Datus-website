import { readCookieChoice } from '../cookie-consent/choice';
import type { Locale } from '../i18n/config';
import { isWebsiteAnalyticsHost } from './analytics-host';

export type LeadMethod = 'website_demo_form' | 'enterprise_page_form' | 'enterprise_inquiry_dialog';
type LeadEvent = 'generate_lead' | 'lead_form_start' | 'lead_form_submit' | 'lead_form_error';
const LEAD_PAGES = new Set(['/book-a-demo/', '/zh/book-a-demo/', '/products/enterprise/', '/zh/products/enterprise/', '/pricing/', '/zh/pricing/']);

/** Call only after the receiver acknowledges a submission. Never pass form values. */
export function trackLeadRequest(locale: Locale, method: LeadMethod, path = window.location.pathname) {
  return trackLeadEvent('generate_lead', locale, method, path);
}

/** Enumerated stages only. Form values and receiver error text never enter GA. */
export function trackLeadEvent(event: LeadEvent, locale: Locale, method: LeadMethod, path = window.location.pathname): boolean {
  if (!isWebsiteAnalyticsHost()) return false;
  if (readCookieChoice()?.analytics !== true || !LEAD_PAGES.has(path)) return false;
  const win = window as typeof window & { gtag?: (...args: unknown[]) => void; 'ga-disable-G-EPVCH78EZP'?: boolean };
  if (win['ga-disable-G-EPVCH78EZP'] || typeof win.gtag !== 'function') return false;
  try {
    win.gtag('event', event, { method, page_path: path, locale, transport_type: 'beacon' });
    return true;
  } catch {
    // Measurement must never stop a visitor from submitting an enquiry.
    return false;
  }
}

/** Receiver acknowledgement, not a scheduled meeting or a completed sale. */
export function trackDemoRequest(locale: Locale) {
  trackLeadRequest(locale, 'website_demo_form', locale === 'zh' ? '/zh/book-a-demo/' : '/book-a-demo/');
}
