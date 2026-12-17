import { useHref, useLocale } from '../../i18n/LocaleContext';
import { GUIDE_PATH, GuideCard } from './guide.mjs';

type Topic = 'architecture' | 'trust' | 'migration' | 'pilot';

export default function GuideCallout({ topic }: { topic: Topic }) {
  const l = useHref();
  const locale = useLocale();
  return <aside className="container field-guide-wrap">
    <GuideCard locale={locale} href={l(GUIDE_PATH)} placement="inline" topic={topic} />
  </aside>;
}
