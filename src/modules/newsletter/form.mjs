import { UI } from '../../i18n/ui.ts';
import { BUTTONDOWN_FORM_ACTION, NEWSLETTER_NOTICE_VERSION } from '../../config/buttondown.mjs';

const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character]);

/** Shared by React pages and the static blog. Works without JavaScript. */
export function newsletterFormHtml({ locale = 'en', placement = 'footer', privacyHref = '/policies/privacy/', compact = false } = {}) {
  const copy = UI[locale].newsletter;
  const id = `newsletter-email-${placement}-${locale}`;
  const hidden = (key, value) => `<input type="hidden" name="metadata__${key}" value="${escapeHtml(value)}">`;

  return `<form class="newsletter-form${compact ? ' newsletter-form--compact' : ''}" data-newsletter-form data-placement="${placement}" data-locale="${locale}" action="${BUTTONDOWN_FORM_ACTION}" method="post">
    <input type="hidden" name="embed" value="1">
    ${hidden('request_type', 'newsletter')}
    ${hidden('signup_source', 'datus_website')}
    ${hidden('website_newsletter_opt_in', 'true')}
    ${hidden('locale', locale)}
    ${hidden('lang', locale === 'zh' ? 'chinese' : 'english')}
    ${hidden('placement', placement)}
    ${hidden('notice_version', NEWSLETTER_NOTICE_VERSION)}
    ${hidden('source_page', 'website')}
    <label for="${id}">${escapeHtml(copy.email)}</label>
    <div class="newsletter-form__row">
      <input id="${id}" type="email" name="email" autocomplete="email" inputmode="email" maxlength="254"${compact ? ` placeholder="${escapeHtml(copy.email)}"` : ''} required>
      <button type="submit">${escapeHtml(copy.subscribe)}</button>
    </div>
    ${compact
      ? `<p class="newsletter-form__privacy">${escapeHtml(copy.compactNotice)}<a href="${escapeHtml(privacyHref)}">${escapeHtml(copy.privacy)}</a>${escapeHtml(copy.privacyAfter)}</p>`
      : `<p class="newsletter-form__notice">${escapeHtml(copy.consent)}</p><p class="newsletter-form__privacy">${escapeHtml(copy.privacyBefore)}<a href="${escapeHtml(privacyHref)}">${escapeHtml(copy.privacy)}</a>${escapeHtml(copy.privacyAfter)}</p>`}
  </form>`;
}

export function newsletterFooterHtml(locale = "en") {
  const copy = UI[locale].newsletter;
  return `<div class="newsletter-footer" id="footer-newsletter"><h3>${escapeHtml(copy.name)}</h3>${newsletterFormHtml({ locale, compact: true })}</div>`;
}
