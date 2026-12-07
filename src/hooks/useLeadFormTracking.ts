import { useRef } from 'react';
import type { Locale } from '../i18n/config';
import { trackLeadEvent, type LeadMethod } from '../lib/demo-tracking';

/** Start once per form visit/opening. Never read or send field contents. */
export function useLeadFormTracking(locale: Locale, method: LeadMethod) {
  const started = useRef(false);
  return {
    start() {
      if (!started.current) started.current = trackLeadEvent('lead_form_start', locale, method);
    },
    submit() { trackLeadEvent('lead_form_submit', locale, method); },
    error() { trackLeadEvent('lead_form_error', locale, method); },
    reset() { started.current = false; },
  };
}
