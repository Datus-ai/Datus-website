import { rememberReceipt } from './receipt';
import { readCookieChoice } from '../../cookie-consent/choice';
import { isWebsiteAnalyticsHost } from '../../lib/analytics-host';
import { BUTTONDOWN_FORM_ACTION } from '../../config/buttondown.mjs';

type Placement = 'footer' | 'newsletter_page';
type Locale = 'en' | 'zh';

/** Read the site's published canonical, never query strings or visitor input. */
export function newsletterSourcePage(): string {
  try {
    const href = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href;
    if (!href) return 'website';
    const url = new URL(href);
    if (!['datus.ai', 'www.datus.ai'].includes(url.hostname)) return 'website';
    if (url.search || url.hash || url.pathname.length > 220) return 'website';
    return /^\/(?:[a-z0-9-]+\/)*$/.test(url.pathname) ? url.pathname : 'website';
  } catch {
    return 'website';
  }
}

/** A native submit attempt, not a confirmed subscription or a sales lead. */
export function trackNewsletterSubmit(locale: Locale, placement: Placement): boolean {
  if (!isWebsiteAnalyticsHost() || readCookieChoice()?.analytics !== true) return false;
  const analytics = window as typeof window & {
    gtag?: (...args: unknown[]) => void;
    'ga-disable-G-EPVCH78EZP'?: boolean;
  };
  if (!analytics.gtag || analytics['ga-disable-G-EPVCH78EZP']) return false;
  try {
    analytics.gtag('event', 'newsletter_form_submit', {
      method: 'buttondown', locale, placement,
      source_page: newsletterSourcePage(), transport_type: 'beacon',
    });
    return true;
  } catch {
    return false;
  }
}

export function bindNewsletterForms(root: ParentNode = document): void {
  root.querySelectorAll<HTMLFormElement>('[data-newsletter-form]').forEach(form => {
    if (form.dataset.newsletterBound) return;
    form.dataset.newsletterBound = 'true';
    form.addEventListener('submit', event => {
      if (form.getAttribute('action') !== BUTTONDOWN_FORM_ACTION) {
        event.preventDefault();
        return;
      }
      if (!form.checkValidity()) return;
      const source = form.elements.namedItem('metadata__source_page') as HTMLInputElement | null;
      if (source) source.value = newsletterSourcePage();
      const locale = form.dataset.locale === 'zh' ? 'zh' : 'en';
      const placement = form.dataset.placement === 'newsletter_page' ? 'newsletter_page' : 'footer';
      rememberReceipt('newsletter', locale);
      trackNewsletterSubmit(locale, placement);
      // Keep the native POST: Buttondown owns validation, CAPTCHA and confirmation.
    });
  });
}
