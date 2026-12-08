import { readCookieChoice } from '../../cookie-consent/choice';
import { isWebsiteAnalyticsHost } from '../../lib/analytics-host';

const TEMPLATE_IDS = ['retail-dashboard', 'retail-inventory-analysis', 'running-analytics-dashboard'] as const;
const ACTIONS = ['copy_prompt', 'copy_cli', 'open_project'] as const;
export type TemplateAction = typeof ACTIONS[number];

/** Resource engagement only. Never a lead, signup or completed product run. */
export function recordTemplateAction(templateId: string, action: TemplateAction): void {
  if (typeof window === 'undefined' || !isWebsiteAnalyticsHost() || readCookieChoice()?.analytics !== true) return;
  if (!TEMPLATE_IDS.includes(templateId as typeof TEMPLATE_IDS[number]) || !ACTIONS.includes(action)) return;
  if (!/^\/(?:zh\/)?templates\/(?:retail-dashboard\/|retail-inventory-analysis\/|running-analytics-dashboard\/)?$/.test(location.pathname)) return;
  const win = window as typeof window & { gtag?: (...args: unknown[]) => void; 'ga-disable-G-EPVCH78EZP'?: boolean };
  if (win['ga-disable-G-EPVCH78EZP'] || typeof win.gtag !== 'function') return;
  try {
    win.gtag('event', 'template_action', {
      template_id: templateId,
      action,
      page_path: location.pathname,
      locale: location.pathname.startsWith('/zh/') ? 'zh' : 'en',
      transport_type: 'beacon',
    });
  } catch {
    // Measurement must never interrupt copying a prompt or opening a project.
  }
}
