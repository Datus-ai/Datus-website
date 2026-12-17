import { localizePath, type Locale } from '../../i18n/config';

// Buttondown has one pair of return URLs per newsletter. This hint can choose
// instructions in the submitting tab. It never authorizes access or sends mail.
const key = 'datus_email_return';
const lifetime = 30 * 60 * 1000;
const submitted = '/newsletter/submitted/';
const confirmed = '/newsletter/confirmed/';
const guide = '/resources/semantic-layer-whitepaper/check-email/';

export function rememberReceipt(kind: 'newsletter' | 'whitepaper', locale: Locale) {
  try {
    // The default English newsletter flow needs no hint. Clear any prior request.
    if (kind === 'newsletter' && locale === 'en') sessionStorage.removeItem(key);
    else sessionStorage.setItem(key, JSON.stringify({ kind, locale, at: Date.now() }));
  } catch { /* The shared instructions still work when storage is blocked. */ }
}

export function followEmailReturn(): boolean {
  const { pathname, search } = window.location;
  if ((pathname !== submitted && pathname !== confirmed) ||
      new URLSearchParams(search).get('via') !== 'buttondown') return false;

  let target = pathname;
  try {
    const hint = JSON.parse(sessionStorage.getItem(key) || 'null');
    const age = Date.now() - hint?.at;
    if ((hint?.kind === 'newsletter' || hint?.kind === 'whitepaper') &&
        (hint.locale === 'en' || hint.locale === 'zh') &&
        Number.isFinite(hint.at) && age >= 0 && age < lifetime) {
      const route = pathname === submitted && hint.kind === 'whitepaper' ? guide : pathname;
      target = localizePath(route, hint.locale);
      if (pathname === confirmed) sessionStorage.removeItem(key);
    } else {
      sessionStorage.removeItem(key);
    }
  } catch { /* New tabs and restricted browsers get the shared instructions. */ }

  // Never forward provider query parameters or take a destination from the URL.
  if (target !== pathname) {
    window.location.replace(target);
    return true;
  }
  window.history.replaceState(null, '', pathname);
  return false;
}
