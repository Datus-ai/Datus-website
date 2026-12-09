import { ArrowRight } from "lucide-react";
import { useHref, useT } from "../../i18n/LocaleContext";
import { ANALYSIS_COPY } from "./analysis-copy";
import BusinessContext from "./BusinessContext";
import type { Scenario } from "./content";

export default function AnalysisSections({ scenarios, consumer }: { scenarios: Scenario[]; consumer?: string }) {
  const t = useT(ANALYSIS_COPY), l = useHref();
  return <>
    <section className="provider-section provider-alt"><div className="container"><div className="provider-heading"><h2>{t.scenariosTitle}</h2></div><div className="analysis-scenarios">{scenarios.map(item=><article key={item.title}><h3>{item.title}</h3><blockquote>{item.question}</blockquote><p>{item.outcome}</p><a href={l(item.href)}>{item.link}<ArrowRight size={14}/></a></article>)}</div></div></section>
    <section className="provider-section" id="how-it-works"><div className="container"><div className="provider-heading"><h2>{t.workflowTitle}</h2><p>{t.workflowLead}</p></div><div className="provider-steps">{t.steps.map((item,i)=><article key={item.title}><span>0{i+1}</span><h3>{item.title}</h3><p>{item.body}</p></article>)}</div></div></section>
    <section className="provider-section provider-alt"><div className="container"><div className="provider-heading"><h2>{t.valueTitle}</h2><p>{t.valueLead}</p></div><BusinessContext consumer={consumer}/></div></section>
  </>;
}
