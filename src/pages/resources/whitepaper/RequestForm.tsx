import { useEffect, useState, type FormEvent } from "react";
import { ArrowRight, Building2, Mail, UserRound } from "lucide-react";
import { useHref, useLocale, useT } from "../../../i18n/LocaleContext";
import { isWebsiteAnalyticsHost } from "../../../lib/analytics-host";
import { readCookieChoice } from "../../../cookie-consent/choice";
import { BUTTONDOWN_FORM_ACTION } from "../../../config/buttondown.mjs";
import { rememberReceipt } from "../../../modules/newsletter/receipt";
import { GUIDE } from "./content";

const resource = "semantic-layer-whitepaper";
const languages = { en: "english", zh: "chinese" };
const page = "/resources/semantic-layer-whitepaper/";

export default function RequestForm() {
  const t = useT(GUIDE);
  const l = useHref();
  const locale = useLocale();
  const [subscribed, setSubscribed] = useState(false);
  const [mode, setMode] = useState<"website" | "local" | "disabled" | null>(null);
  useEffect(() => {
    const local = import.meta.env.VITE_WHITEPAPER_LIVE === "1" &&
      ["127.0.0.1", "localhost", "[::1]"].includes(window.location.hostname);
    setMode(isWebsiteAnalyticsHost() ? "website" : local ? "local" : "disabled");
  }, []);
  const live = mode === "website" || mode === "local";

  function submit(event: FormEvent<HTMLFormElement>) {
    const form = event.currentTarget;
    for (const input of form.querySelectorAll<HTMLInputElement>('input[type="text"]')) {
      input.value = input.value.trim();
    }
    if (!live || form.action !== BUTTONDOWN_FORM_ACTION || !form.reportValidity()) {
      event.preventDefault();
      return;
    }
    if (mode === "website") {
      rememberReceipt("whitepaper", locale);
      trackAttempt();
    }
    // Leave navigation, validation challenges and confirmation to Buttondown.
  }

  function trackAttempt() {
    try {
      const analytics = window as typeof window & {
        gtag?: (...args: unknown[]) => void;
        "ga-disable-G-EPVCH78EZP"?: boolean;
      };
      if (readCookieChoice()?.analytics && !analytics["ga-disable-G-EPVCH78EZP"]) {
        analytics.gtag?.("event", "whitepaper_form_submit", {
          resource, locale, source_page: l(page), method: "buttondown", transport_type: "beacon",
        });
      }
    } catch { /* Measurement must never block a request. */ }
  }

  return <form className="guide-form" method="post" action={BUTTONDOWN_FORM_ACTION} onSubmit={submit}>
    <input type="hidden" name="embed" value="1" />
    <input type="hidden" name="tag" value={resource + "-" + locale} />
    <input type="hidden" name="metadata__requested_resource" value={resource} />
    <input type="hidden" name="metadata__request_type" value="whitepaper" />
    <input type="hidden" name="metadata__signup_source" value="datus_website" />
    <input type="hidden" name="metadata__placement" value="whitepaper_page" />
    <input type="hidden" name="metadata__source_page" value={l(page)} />
    <input type="hidden" name="metadata__resource_language" value={languages[locale]} />
    <input type="hidden" name="metadata__locale" value={locale} />
    <input type="hidden" name="metadata__notice_version" value="2026-12-17" />
    <div className="guide-fields">
      <label>
        {t.name}<span className="guide-required" aria-hidden="true"> *</span>
        <span className="guide-input">
          <UserRound size={17} aria-hidden="true" />
          <input id="guide-name" name="metadata__name" type="text" autoComplete="name" required
            placeholder={t.namePlaceholder} maxLength={100} pattern=".*\S.*" />
        </span>
      </label>
      <label>
        {t.company}<span className="guide-required" aria-hidden="true"> *</span>
        <span className="guide-input">
          <Building2 size={17} aria-hidden="true" />
          <input id="guide-company" name="metadata__company" type="text" autoComplete="organization" required
            placeholder={t.companyPlaceholder} maxLength={160} pattern=".*\S.*" />
        </span>
      </label>
      <label className="guide-email">
        {t.email}<span className="guide-required" aria-hidden="true"> *</span>
        <span className="guide-input">
          <Mail size={17} aria-hidden="true" />
          <input id="guide-email" type="email" name="email" autoComplete="email" inputMode="email"
            placeholder={t.placeholder} maxLength={254} required aria-describedby="guide-instructions" />
        </span>
      </label>
    </div>
    <label className="guide-consent guide-privacy">
      <input id="guide-privacy" type="checkbox" name="metadata__privacy_consent" value="agreed" required />
      <span>{t.privacyBefore}<a href={l("/policies/privacy/")} target="_blank" rel="noopener noreferrer">{t.privacyLink}</a>{t.privacyAfter}<span className="guide-required" aria-hidden="true"> *</span></span>
    </label>
    <label className="guide-consent">
      <input id="guide-newsletter" type="checkbox" name="metadata__website_newsletter_opt_in" value="true"
        checked={subscribed} onChange={e => setSubscribed(e.currentTarget.checked)} />
      <span>{t.subscribe}</span>
    </label>
    {subscribed && <input type="hidden" name="metadata__lang" value={languages[locale]} />}
    <div className="guide-submit">
      <button type="submit" disabled={!live}>{t.send}<ArrowRight size={18} aria-hidden="true" /></button>
      <p id="guide-instructions">{t.instructions}</p>
    </div>
    {mode === "disabled" && <small>{t.disabled}</small>}
    {mode === "local" && <small>{t.localDelivery}</small>}
  </form>;
}
