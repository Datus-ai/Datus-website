import { useState, type KeyboardEvent } from "react";
import { ArrowRight, Check, GitBranch, Layers3, MessageSquare } from "lucide-react";
import SiteLayout from "../../../components/SiteLayout";
import Breadcrumb from "../../../components/Breadcrumb";
import FAQ from "../../../components/FAQ";
import { useHref, useLocale, useT } from "../../../i18n/LocaleContext";
import { UI } from "../../../i18n/ui";
import { STUDIO_START_URL } from "../../../config/nav";
import { studioCtaUrl } from "../../../lib/studio-cta";
import BusinessContext from "../BusinessContext";
import { MODEL_GUIDE, ONTOLOGY_GUIDE, PROVIDER_COMMON, PROVIDER_COPY, SEMANTIC_GUIDE, type ProviderKey } from "./content";
import "../style.css";

export default function ProviderPage({ provider }: { provider: ProviderKey }) {
  const t = useT(PROVIDER_COPY)[provider], c = useT(PROVIDER_COMMON), ui = useT(UI), l = useHref(), locale = useLocale();
  const [tab, setTab] = useState(0), path = `/models/${provider}/`;
  const id = `provider-${provider}`;
  function keyTab(e: KeyboardEvent<HTMLButtonElement>, i: number) {
    const next = e.key === "Home" ? 0 : e.key === "End" ? 1 : ["ArrowLeft", "ArrowRight"].includes(e.key) ? 1-i : null;
    if (next !== null) { e.preventDefault(); setTab(next); document.getElementById(`${id}-tab-${next}`)?.focus(); }
  }
  return <SiteLayout className="model-provider-page">
    <Breadcrumb currentUrl={path} items={[{ label: ui.nav.home, href: "/" }, { label: ui.products.models, href: "/models/" }, { label: t.name }]}/>
    <section className="provider-section provider-hero"><div className="container provider-hero-grid">
      <div><span className="eyebrow">{t.name} + Datus</span><h1>{t.title}</h1><p className="lead">{t.lead}</p><div className="provider-actions"><a className="btn btn-primary" href={l("/solutions/semantic-layer/")}>{c.semanticCta}<ArrowRight size={15}/></a><a className="btn btn-ghost" href={l("/book-a-demo/")}>{ui.common.bookDemo}</a></div><a className="provider-doc" href={MODEL_GUIDE} target="_blank" rel="noopener noreferrer">{c.guide}<ArrowRight size={14}/></a></div>
      <div className="provider-example"><div className="provider-example-title"><MessageSquare size={17}/>{c.sample}</div><blockquote>{t.question}</blockquote>
        <div className="provider-tabs" role="tablist" aria-label={c.sample}>{c.tabs.map((text,i)=><button type="button" role="tab" id={`${id}-tab-${i}`} key={text} aria-selected={tab===i} aria-controls={`${id}-panel-${i}`} tabIndex={tab===i?0:-1} onClick={()=>setTab(i)} onKeyDown={e=>keyTab(e,i)}>{text}</button>)}</div>
        <div role="tabpanel" id={`${id}-panel-0`} aria-labelledby={`${id}-tab-0`} hidden={tab!==0} className="provider-model-panel"><Layers3 size={24}/><h2>{c.metric}</h2><p>{c.formula}</p><div className="provider-rule"><Check size={16}/><strong>{c.rule}</strong><span>{c.criteria}</span></div></div>
        <div role="tabpanel" id={`${id}-panel-1`} aria-labelledby={`${id}-tab-1`} hidden={tab!==1} className="provider-model-panel"><GitBranch size={24}/><div className="provider-concepts">{c.concepts.map((text,i)=><div key={text}><strong>{text}</strong>{i<2&&<span>{c.roles[i]}<ArrowRight size={15}/></span>}</div>)}</div><p>{c.mapping}</p></div>
      </div>
    </div></section>
    <section className="provider-section provider-alt"><div className="container"><div className="provider-heading"><span className="eyebrow">{c.eyebrow}</span><h2>{c.contextTitle}</h2><p>{c.contextLead}</p></div><BusinessContext consumer={t.consumer}/></div></section>
    <section className="provider-section"><div className="container"><div className="provider-heading"><h2>{c.workflowTitle}</h2></div><div className="provider-steps">{c.steps.map((s,i)=><article key={s.title}><span>0{i+1}</span><h3>{s.title}</h3><p>{s.body}</p></article>)}</div></div></section>
    <section className="provider-section provider-alt"><div className="container"><div className="provider-heading"><h2>{c.supportTitle}</h2></div><div className="provider-support"><article><h3>{c.catalog}</h3><p>{t.support}</p><div className="provider-model-ids">{t.modelIds.map(m=><code key={m}>{m}</code>)}</div><p><strong>{c.provider}: </strong><code>{t.type}</code></p><p>{c.auth} {c.availability}</p><a href={MODEL_GUIDE} target="_blank" rel="noopener noreferrer">{c.guide}<ArrowRight size={14}/></a></article><article><h3>{c.definitionsTitle}</h3><p>{c.definitionsBody}</p><a href={SEMANTIC_GUIDE} target="_blank" rel="noopener noreferrer">{c.semanticGuide}<ArrowRight size={14}/></a><a href={ONTOLOGY_GUIDE} target="_blank" rel="noopener noreferrer">{c.ontologyGuide}<ArrowRight size={14}/></a><a href={l("/databases/")}>{c.databases}<ArrowRight size={14}/></a></article></div></div></section>
    <FAQ items={t.faqs} currentUrl={path} maxWidth={1000}/>
    <section className="provider-section provider-closing"><div className="container"><h2>{c.closing}</h2><p>{c.closingLead}</p><div className="provider-actions"><a className="btn btn-primary" href={studioCtaUrl(STUDIO_START_URL,`models_${provider}_closing`,locale)}>{ui.common.tryStudio}<ArrowRight size={15}/></a><a className="btn btn-ghost" href={l("/book-a-demo/")}>{ui.common.bookDemo}</a><a href={l("/models/")}>{ui.products.models}<ArrowRight size={14}/></a></div></div></section>
  </SiteLayout>;
}
