import { useEffect } from 'react';
import { useHref, useLocale } from '../../i18n/LocaleContext';
import { newsletterFormHtml } from './form.mjs';
import { bindNewsletterForms } from './client';
import './style.css';

export default function NewsletterForm({ placement = 'footer', compact = false }: { placement?: 'footer' | 'newsletter_page'; compact?: boolean }) {
  const locale = useLocale();
  const href = useHref();
  useEffect(() => { bindNewsletterForms(); }, [locale, placement, compact]);
  return <div dangerouslySetInnerHTML={{ __html: newsletterFormHtml({ locale, placement, compact, privacyHref: href('/policies/privacy/') }) }} />;
}
