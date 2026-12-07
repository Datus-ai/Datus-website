import { readCookieChoice } from "../cookie-consent/choice";
import { isWebsiteAnalyticsHost } from "./analytics-host";

/** Measure navigation intent only; a click is not a completed signup. */
export function setupCtaMeasurement() {
  if (!isWebsiteAnalyticsHost()) return;
  document.addEventListener("click", (event) => {
    if (event.defaultPrevented || readCookieChoice()?.analytics !== true) return;
    const target = event.target;
    if (!(target instanceof Element)) return;
    const link = target.closest<HTMLAnchorElement>("a[href]");
    if (!link || link.hasAttribute("download")) return;
    let url: URL;
    try { url = new URL(link.href, location.href); } catch { return; }
    const destination = url.origin === location.origin && /^\/(?:zh\/)?book-a-demo\/?$/.test(url.pathname)
      ? "demo"
      : url.protocol === "https:" && url.hostname === "studio.datus.ai"
      ? "studio"
      : url.protocol === "https:" && url.hostname === "github.com" && /^\/Datus-ai(?:\/|$)/i.test(url.pathname)
        ? "github"
        : url.protocol === "mailto:" && url.pathname.toLowerCase() === "contact@datus.ai"
          ? "contact" : null;
    if (!destination) return;
    const win = window as typeof window & { gtag?: (...args: unknown[]) => void; "ga-disable-G-EPVCH78EZP"?: boolean };
    if (win["ga-disable-G-EPVCH78EZP"] || typeof win.gtag !== "function") return;
    const placement = link.closest("header, nav") ? "navigation"
      : link.closest("footer") ? "footer" : "body";
    // Enumerated fields only: no link text, query strings, emails or prompts.
    win.gtag("event", "website_cta_click", {
      destination,
      placement,
      page_path: location.pathname,
      locale: location.pathname === "/zh" || location.pathname.startsWith("/zh/") ? "zh" : "en",
      transport_type: "beacon",
    });
  });
}
