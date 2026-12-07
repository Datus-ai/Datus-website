export const COOKIE_CHOICE_KEY = "datus_website_cookie_consent";
export const COOKIE_CHOICE_VERSION = "2026-10-15";
export const COOKIE_CHOICE_AGE = 180 * 24 * 60 * 60 * 1000;
export const ANALYTICS_CONSENT_EVENT = "datus:analytics-consent";

export interface CookieChoice {
  necessary: true;
  analytics: boolean;
  version: string;
  savedAt: number;
}

function isCurrentChoice(value: unknown): value is CookieChoice {
  if (!value || typeof value !== "object") return false;
  const choice = value as Partial<CookieChoice>;
  const age = Date.now() - (choice.savedAt ?? NaN);
  return choice.version === COOKIE_CHOICE_VERSION &&
    choice.necessary === true &&
    typeof choice.analytics === "boolean" &&
    Number.isFinite(choice.savedAt) && age >= 0 && age < COOKIE_CHOICE_AGE;
}

export function readCookieChoice(cachedRefusal: CookieChoice | null = null): CookieChoice | null {
  const refusal = isCurrentChoice(cachedRefusal) && cachedRefusal.analytics === false
    ? cachedRefusal : null;
  try {
    const value: unknown = JSON.parse(localStorage.getItem(COOKIE_CHOICE_KEY) || "null");
    const stored = isCurrentChoice(value) ? value : null;
    // A failed write must not replace a newer in-memory refusal with old consent.
    if (refusal && (!stored || refusal.savedAt > stored.savedAt)) return refusal;
    return stored;
  } catch {
    return refusal;
  }
}
