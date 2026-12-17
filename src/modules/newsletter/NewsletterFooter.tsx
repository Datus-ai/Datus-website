import { useCurrentPath, useT } from '../../i18n/LocaleContext';
import { UI } from '../../i18n/ui';
import NewsletterForm from './NewsletterForm';

export default function NewsletterFooter() {
  const copy = useT(UI).newsletter;
  const path = useCurrentPath();
  if (path === '/newsletter/') return null;
  return <div className="newsletter-footer" id="footer-newsletter">
    <h3>{copy.name}</h3>
    <NewsletterForm compact />
  </div>;
}
