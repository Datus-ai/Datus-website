import { readCookieChoice } from "../../../cookie-consent/choice";
import { isWebsiteAnalyticsHost } from "../../../lib/analytics-host";
import { TEST_PATH } from "./content";

// A request for the sample kit is engagement only. Never send the example
// identity, a query, result, or any form data.
export function measure(action: "inspect" | "scenario" | "download_request") {
  if (typeof window === "undefined" || !isWebsiteAnalyticsHost()) return;
  const path = window.location.pathname;
  const win = window as typeof window & {
    gtag?: (...args: unknown[]) => void;
    "ga-disable-G-EPVCH78EZP"?: boolean;
  };
  if (path !== TEST_PATH && path !== "/zh" + TEST_PATH) return;
  if (readCookieChoice()?.analytics !== true || win["ga-disable-G-EPVCH78EZP"]) return;
  try {
    win.gtag?.("event", "rls_example_action", {
      action, page_path: path, locale: path === TEST_PATH ? "en" : "zh", transport_type: "beacon",
    });
  } catch {
    // Measurement must not block the example or download.
  }
}
