import { ArrowUpRight, Layers3, PanelsTopLeft, ShieldCheck } from 'lucide-react';
import { useHref, useT } from '../../../i18n/LocaleContext';
import { AI_BI_CONTENT } from './content';

const icons = [Layers3, PanelsTopLeft, ShieldCheck];

export default function StackFit() {
  const t = useT(AI_BI_CONTENT).stack;
  const l = useHref();

  return <section id="ai-bi-stack" className="container ai-bi-section ai-bi-stack" aria-labelledby="ai-bi-stack-title">
    <div className="ai-bi-section-head">
      <span className="eyebrow">{t.eyebrow}</span>
      <h2 id="ai-bi-stack-title">{t.title}</h2>
      <p className="lead">{t.lead}</p>
    </div>
    <div className="ai-bi-stack__sources">
      <h3>{t.sourcesTitle}</h3>
      <ul>{t.sources.map(source => <li key={source.href}>
        <a href={l(source.href)}>
          <img src={`/integrations/logos/${source.logo}`} alt="" width="32" height="32" loading="lazy"/>
          <span>{source.name}</span><ArrowUpRight size={16} aria-hidden="true"/>
        </a>
      </li>)}</ul>
      <div className="ai-bi-stack__source-note"><p>{t.sourceNote}</p><a className="ai-bi-text-link" href={l('/databases/')}>{t.allSources}<ArrowUpRight size={15} aria-hidden="true"/></a></div>
    </div>
    <div className="ai-bi-stack__checks">{t.checks.map((check, index) => {
      const Icon = icons[index];
      return <article key={check.href}>
        <Icon size={30} strokeWidth={1.5} aria-hidden="true"/>
        <h3>{check.title}</h3><p>{check.body}</p>
        <a className="ai-bi-text-link" href={l(check.href)}>{check.link}<ArrowUpRight size={15} aria-hidden="true"/></a>
      </article>;
    })}</div>
    <p className="ai-bi-stack__evaluation">{t.evaluation} <a href={l('/blog/ai-data-analysis-tools/')}>{t.evaluationLink}<ArrowUpRight size={15} aria-hidden="true"/></a></p>
  </section>;
}
