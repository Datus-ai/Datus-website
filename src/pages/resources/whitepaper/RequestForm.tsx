import { useEffect, useState, type FormEvent } from "react";
import { ArrowRight, Building2, Mail, UserRound } from "lucide-react";
import { useHref, useLocale, useT } from "../../../i18n/LocaleContext";
import { isWebsiteAnalyticsHost } from "../../../lib/analytics-host";
import { readCookieChoice } from "../../../cookie-consent/choice";
import { GUIDE } from "./content";

const resource = "semantic-layer-whitepaper";
const languages = { en: "english", zh: "chinese" };
const page = "/resources/semantic-layer-whitepaper/";

export default function RequestForm() {
  const t = useT(GUIDE);
  const l = useHref();
  const locale = useLocale();
  const [subscribed, setSubscribed] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [mode, setMode] = useState<"loading" | "live" | "local-live" | "preview" | "offline">("loading");
  useEffect(() => {
    const local = ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
    if (!local) {
      setMode(isWebsiteAnalyticsHost() ? "live" : "offline");
      return;
    }
    let active = true;
    fetch("/__guide-preview/mode", { cache: "no-store" })
      .then(response => response.ok ? response.json() : null)
      .then(config => {
        if (active) setMode(config?.live === true ? "local-live" : "preview");
      })
      .catch(() => { if (active) setMode("preview"); });
    return () => { active = false; };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending || mode === "loading" || mode === "offline") return;
    const form = event.currentTarget;
    for (const input of form.querySelectorAll<HTMLInputElement>('input[type="text"]')) {
      input.value = input.value.trim();
    }
    if (!form.reportValidity()) return;
    const receipt = l(page + "check-email/");
    if (mode === "preview") {
      window.location.assign(receipt);
      return;
    }
    setError("");
    setSending(true);
    if (mode === "live") trackAttempt();
    try {
      const response = await fetch("/api/whitepaper/", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
        mode: "same-origin", redirect: "error", credentials: "omit",
        signal: AbortSignal.timeout(20000),
      });
      if (response.status === 202 && (await response.json()).code === "check_inbox") {
        window.location.assign(receipt);
        return;
      }
      setError(response.status === 429 ? t.wait : t.failed);
    } catch {
      setError(t.failed);
    }
    setSending(false);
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

  return <form className="guide-form" method="post" action="/api/whitepaper/" onSubmit={submit} aria-busy={sending}>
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
      <button type="submit" disabled={sending || mode === "offline" || mode === "loading"}>{sending ? t.sending : t.send}<ArrowRight size={18} aria-hidden="true" /></button>
      <p id="guide-instructions">{t.instructions}</p>
    </div>
    {error && <p role="alert" className="guide-error">{error}</p>}
    {mode === "offline" && <small>{t.disabled}</small>}
  </form>;
}
