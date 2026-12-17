import { ArrowRight } from "lucide-react";
import SiteLayout from "../../../components/SiteLayout";
import Breadcrumb from "../../../components/Breadcrumb";
import FAQ from "../../../components/FAQ";
import { useHref, useT } from "../../../i18n/LocaleContext";
import { UI } from "../../../i18n/ui";
import { PROVIDER_COPY, type ProviderKey } from "./content";
import { ANALYSIS_COPY } from "../analysis-copy";
import BusinessExample from "../BusinessExample";
import AnalysisSections from "../AnalysisSections";
import ModelsClosing from "../ModelsClosing";
import "../style.css";

export default function ProviderPage({ provider }: { provider: ProviderKey }) {
  const t = useT(PROVIDER_COPY)[provider], c = useT(ANALYSIS_COPY), ui = useT(UI), l = useHref();
  const path = `/models/${provider}/`;
  return <SiteLayout className="model-provider-page">
    <Breadcrumb currentUrl={path} items={[{ label: ui.nav.home, href: "/" }, { label: ui.products.models, href: "/models/" }, { label: t.name }]}/>
    <section className="provider-section provider-hero"><div className="container provider-hero-grid">
      <div><span className="eyebrow">{t.name} + Datus</span><h1>{t.title}</h1><p className="lead">{t.lead}</p><div className="provider-actions">
        <a className="btn btn-primary" href={l("/book-a-demo/")}>{ui.common.bookDemo}<ArrowRight size={15}/></a>
        <a className="btn btn-ghost" href="#how-it-works">{c.how}</a>
      </div></div>
      <BusinessExample question={t.question} id={`provider-${provider}`}/>
    </div></section>
    <AnalysisSections scenarios={t.scenarios} consumer={t.consumer} source={t.source}/>
    <FAQ items={t.faqs} currentUrl={path} maxWidth={1000}/>
    <ModelsClosing tag={`models_${provider}_closing`}/>
  </SiteLayout>;
}
