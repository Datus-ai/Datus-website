import { ArrowRight } from "lucide-react";
import { useHref, useT } from "../../i18n/LocaleContext";
import { ANALYSIS_COPY } from "./analysis-copy";
import BusinessContext from "./BusinessContext";
import type { Scenario, SourceNote } from "./content";

export default function AnalysisSections({ scenarios, consumer, source }: { scenarios: Scenario[]; consumer?: string; source?: SourceNote }) {
  const t = useT(ANALYSIS_COPY), l = useHref();
  return <>
    <section className="provider-section provider-alt"><div className="container"><div className="provider-heading"><h2>{t.scenariosTitle}</h2></div><div className="analysis-scenarios">{scenarios.map(item=><article key={item.title}><h3>{item.title}</h3><blockquote>{item.question}</blockquote><p>{item.outcome}</p><a href={l(item.href)}>{item.link}<ArrowRight size={14}/></a></article>)}</div></div></section>
    <section className="provider-section" id="how-it-works"><div className="container"><div className="provider-heading"><h2>{t.workflowTitle}</h2><p>{t.workflowLead}</p></div><div className="provider-steps">{t.steps.map((item,i)=><article key={item.title}><span>0{i+1}</span><h3>{item.title}</h3><p>{item.body}</p></article>)}</div></div></section>
    <section className="provider-section provider-alt" id="business-context"><div className="container"><div className="provider-heading"><h2>{t.valueTitle}</h2><p>{t.valueLead}</p></div>
      {source&&<aside className="analysis-source" aria-label={source.title}><strong>{source.title}</strong><p>{source.body}</p><div>{source.links.map(link=><a key={link.href} href={l(link.href)} target={link.href.startsWith("https://") ? "_blank" : undefined} rel={link.href.startsWith("https://") ? "noopener noreferrer" : undefined}>{link.label}<ArrowRight size={12}/></a>)}</div></aside>}
      <BusinessContext consumer={consumer}/></div></section>
  </>;
}
