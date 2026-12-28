import { CalendarDays, Layers3, Sparkles } from 'lucide-react';
import SiteLayout from '../../components/SiteLayout';
import Breadcrumb from '../../components/Breadcrumb';
import { useHref, useT } from '../../i18n/LocaleContext';
import { UI } from '../../i18n/ui';
import NewsletterForm from '../../modules/newsletter/NewsletterForm';
import { NEWSLETTER_CONTENT } from './content';

const TOPIC_ICONS = [Layers3, CalendarDays, Sparkles];

export default function NewsletterPage() {
  const l = useHref();
  const copy = useT(NEWSLETTER_CONTENT);
  const ui = useT(UI);
  return <SiteLayout>
    <div className="newsletter-page">
      <Breadcrumb currentUrl="/newsletter/" items={[
        { label: ui.nav.home, href: '/' }, { label: ui.newsletter.name },
      ]} />
      <section className="newsletter-hero" aria-labelledby="newsletter-title">
        <div>
          <span className="newsletter-hero__eyebrow">{copy.eyebrow}</span>
          <h1 id="newsletter-title">{copy.title}</h1>
          <p className="newsletter-hero__lead">{copy.lead}</p>
        </div>
        <div className="newsletter-signup">
          <h2>{copy.formTitle}</h2>
          <p>{copy.confirmation}</p>
          <NewsletterForm placement="newsletter_page" />
        </div>
      </section>
      <section className="newsletter-topics" aria-labelledby="newsletter-topics-title">
        <h2 id="newsletter-topics-title">{copy.topicsTitle}</h2>
        <div className="newsletter-topics__grid">{copy.topics.map((topic, index) => {
          const Icon = TOPIC_ICONS[index];
          return <article className="newsletter-topic" key={topic.title}>
            <Icon aria-hidden="true" /><h3>{topic.title}</h3><p>{topic.body}</p>
          </article>;
        })}</div>
      </section>
      <div className="newsletter-reading"><a href={l("/blog/")}>{copy.reading}</a></div>
    </div>
  </SiteLayout>;
}
