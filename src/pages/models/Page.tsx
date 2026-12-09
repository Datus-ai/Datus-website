import { ArrowRight } from "lucide-react";
import SiteLayout from "../../components/SiteLayout";
import Breadcrumb from "../../components/Breadcrumb";
import FAQ from "../../components/FAQ";
import { useHref, useT } from "../../i18n/LocaleContext";
import { UI } from "../../i18n/ui";
import { modelsFaq } from "./faq";
import { modelsPage, PROVIDER_DOCS } from "./content";
import { ANALYSIS_COPY } from "./analysis-copy";
import BusinessExample from "./BusinessExample";
import AnalysisSections from "./AnalysisSections";
import ModelsClosing from "./ModelsClosing";
import "./style.css";

export default function ModelsPage() {
  const t = useT(modelsPage), c = useT(ANALYSIS_COPY), ui = useT(UI), faq = useT(modelsFaq), l = useHref();
  return <SiteLayout className="models-page model-provider-page">
    <Breadcrumb currentUrl="/models/" items={[{ label: ui.nav.home, href: "/" }, { label: ui.nav.integrations, href: "/integrations/" }, { label: ui.products.models }]}/>
    <section className="provider-section provider-hero"><div className="container provider-hero-grid"><div><span className="eyebrow">{t.hero.eyebrow}</span><h1>{t.hero.heading}</h1><p className="lead">{t.hero.lead}</p><div className="provider-actions">
      <a className="btn btn-primary" href={l("/book-a-demo/")}>{ui.common.bookDemo}<ArrowRight size={15}/></a>
      <a className="btn btn-ghost" href="#how-it-works">{c.how}</a>
    </div></div><BusinessExample question={t.question} id="models-overview"/></div></section>
    <AnalysisSections scenarios={t.scenarios}/>
    <section className="provider-section" id="supported-models"><div className="container"><div className="provider-heading"><h2>{t.catalog.title}</h2><p>{t.catalog.lead}</p></div><div className="grid grid-4 models-supported-grid">
      {t.providers.map(p=>{const content=<><h3>{p.name}</h3><p>{p.notes}</p></>;return p.key==="claude"||p.key==="openai"?<a className="model-family-card model-family-card--linked" key={p.key} href={l(`/models/${p.key}/`)}>{content}<ArrowRight size={15}/></a>:<article className="model-family-card" key={p.key}>{content}</article>;})}
    </div><a className="provider-doc" href={PROVIDER_DOCS} target="_blank" rel="noopener noreferrer">{c.setupGuide}<ArrowRight size={14}/></a></div></section>
    <FAQ items={faq} currentUrl="/models/" maxWidth={1000}/>
    <ModelsClosing tag="models_closing"/>
  </SiteLayout>;
}
