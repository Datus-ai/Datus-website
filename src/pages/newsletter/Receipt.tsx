import { ArrowRight, CircleCheck, MailOpen } from 'lucide-react';
import LanguageSwitcher from '../../components/LanguageSwitcher';
import SiteLayout from '../../components/SiteLayout';
import { useCurrentPath, useHref, useT } from '../../i18n/LocaleContext';
import { EMAIL_RECEIPTS } from './content';
import './receipt.css';

export default function NewsletterReceipt() {
  const confirmed = useCurrentPath() === '/newsletter/confirmed/';
  const Icon = confirmed ? CircleCheck : MailOpen;
  const copy = useT(EMAIL_RECEIPTS)[confirmed ? 'confirmed' : 'submitted'];
  const l = useHref();
  const next = confirmed ? '/blog/' : '/resources/semantic-layer-whitepaper/check-email/';
  return <SiteLayout className="email-receipt-page">
    <section className="email-receipt" aria-labelledby="email-receipt-title">
      <Icon className="email-receipt__icon" size={44} strokeWidth={1.5} aria-hidden="true" />
      <h1 id="email-receipt-title">{copy.title}</h1>
      <p>{copy.body}</p>
      <p>{copy.note}</p>
      <LanguageSwitcher className="nav-lang nav-lang--mobile" />
      <a className="email-receipt__link" href={l(next)}>{copy.action}<ArrowRight size={17} aria-hidden="true" /></a>
    </section>
  </SiteLayout>;
}
