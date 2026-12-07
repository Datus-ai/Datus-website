import { readCookieChoice } from '../../cookie-consent/choice';
import { CONVERTER_PATH, CONVERTER_PATHS } from './routes';
import type { IDirection } from './utils/session';

const MEASUREMENT_ID = 'G-EPVCH78EZP';
const FORMATS = new Set(['ossie', 'cube', 'dbt', 'omni', 'microsoft', 'snowflake', 'databricks', 'looker', 'gooddata', 'sigma', 'thoughtspot']);
const STATUSES = new Set(['success', 'partial', 'blocked', 'cancelled', 'timeout', 'error']);
type Outcome = 'success' | 'partial' | 'blocked' | 'cancelled' | 'timeout' | 'error';

export interface ConverterMeasurement {
  start(): void;
  result(status: Outcome): void;
  download(edited: boolean): void;
}

/** One request's public context, never its files, options, diagnostics or identifiers. */
export function createConverterMeasurement(
  direction: IDirection,
  format: string,
  sample: boolean,
): ConverterMeasurement {
  const side = direction === 'import' ? 'import' : 'export';
  const zh = typeof window !== 'undefined' && /^\/zh(?:\/|$)/.test(window.location.pathname);
  const rawPath = typeof window === 'undefined' ? '' : window.location.pathname.replace(/^\/zh(?=\/)/, '').replace(/\/?$/, '/');
  const path = CONVERTER_PATHS.includes(rawPath) ? rawPath : CONVERTER_PATH;
  const pagePath = (zh ? '/zh' : '') + path;
  const platform = FORMATS.has(format) ? format : 'other';
  const fields = {
    direction: side,
    source_format: side === 'import' ? platform : 'ossie',
    target_format: side === 'import' ? 'ossie' : platform,
    input_kind: sample ? 'sample' : 'custom',
    locale: zh ? 'zh' : 'en',
    page_path: pagePath,
    page_location: typeof window === 'undefined' ? '' : window.location.origin + pagePath,
    page_referrer: '',
    page_title: 'Apache Ossie model converter',
    send_to: MEASUREMENT_ID,
  };
  let started = false;
  let completed: Outcome | undefined;
  const emit = (name: string, extra: Record<string, string | boolean> = {}) => {
    try {
      if (typeof window === 'undefined' || readCookieChoice()?.analytics !== true) return;
      const win = window as typeof window & { gtag?: (...args: unknown[]) => void; 'ga-disable-G-EPVCH78EZP'?: boolean };
      if (win['ga-disable-G-EPVCH78EZP'] || typeof win.gtag !== 'function') return;
      win.gtag('event', name, { ...fields, ...extra });
    } catch {
      // Measurement must never change conversion or download behavior.
    }
  };
  return {
    start() {
      if (started) return;
      started = true;
      emit('semantic_converter_start');
    },
    result(status) {
      if (!started || completed || !STATUSES.has(status)) return;
      completed = status;
      emit('semantic_converter_result', { conversion_status: status });
    },
    download(edited) {
      if (completed !== 'success' && completed !== 'partial') return;
      // The browser received a download request; saving to disk is not observable.
      emit('semantic_converter_download', { conversion_status: completed, edited_output: Boolean(edited) });
    },
  };
}
