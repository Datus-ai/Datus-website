import { useEffect, useState } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, CheckCircle2, Copy, Database, Download, FileCode2, GitBranch, Info } from "lucide-react";
import Breadcrumb from "../../../components/Breadcrumb";
import FAQ from "../../../components/FAQ";
import SiteLayout from "../../../components/SiteLayout";
import { STUDIO_START_URL } from "../../../config/nav";
import { useHref, useLocale, useT } from "../../../i18n/LocaleContext";
import { UI } from "../../../i18n/ui";
import { studioCtaUrl } from "../../../lib/studio-cta";
import { DBT_COPY } from "./content";
import results from "./results.json";
import "./style.css";

const path = "/integrations/dbt/";
const dbtMark = "/integrations/logos/dbt.svg";
const datusMark = "/brand-mark.svg";
const regions = ["East", "West"] as const;
type Field = "shipping" | "billing";
type Choice = { field: Field; select: (field: Field) => void };

function RegionChoice({ field, select }: Choice) {
  const { demo } = useT(DBT_COPY);
  return (
    <div className="dbt-choice" role="group" aria-label={demo.field}>
      <span>{demo.field}</span>
      <div>
        {(["shipping", "billing"] as const).map(key => (
          <button type="button" key={key} aria-pressed={field === key} onClick={() => select(key)}>
            {demo[key]}
          </button>
        ))}
      </div>
    </div>
  );
}

function Comparison({ field, select }: Choice) {
  const { demo } = useT(DBT_COPY);
  const { sales } = results[field];
  const { reference } = results;
  const match = regions.every(key => reference[key] === sales[key]);
  const total = reference.East + reference.West;
  return (
    <figure className="dbt-comparison" aria-label={demo.label}>
      <figcaption>
        <div><small>{demo.period}</small><strong>{demo.title}</strong></div>
        <div className="dbt-total"><small>{demo.total}</small><strong>${total}</strong></div>
      </figcaption>
      <RegionChoice field={field} select={select} />
      <div className="dbt-legend">
        <span><i className="dbt-ref" />{demo.reference}</span>
        <span><i />DOSI</span>
      </div>
      {regions.map(key => (
        <div key={key} className="dbt-pair">
          <b>{demo[key]}</b>
          <div>
            {[reference[key], sales[key]].map((amount, i) => (
              <div key={i} className="dbt-series">
                <span className="dbt-hidden">{i ? "DOSI" : "MetricFlow"}</span>
                <div><i className={i ? "" : "dbt-ref"} style={{width: amount / total * 100 + "%"}} /></div>
                <strong>${amount}</strong>
              </div>
            ))}
          </div>
        </div>
      ))}
      <div className="dbt-verdict" role="status">
        {match ? <CheckCircle2 size={18} aria-hidden /> : <Info size={18} aria-hidden />}
        <div><strong>{match ? demo.match : demo.mismatch}</strong>
          <p>{match ? demo.correct : demo.difference}</p>
        </div>
      </div>
    </figure>
  );
}

function Routes() {
  const { routes } = useT(DBT_COPY);
  const l = useHref();
  return (
    <section className="dbt-section dbt-alternative" aria-labelledby="dbt-paths">
      <div className="container">
        <header className="dbt-heading">
          <span className="eyebrow">{routes.label}</span>
          <h2 id="dbt-paths">{routes.title}</h2>
          <p>{routes.lead}</p>
        </header>
        <div className="dbt-origin"><Database size={19} aria-hidden />{routes.origin}</div>
        <div className="dbt-paths">
          <article>
            <div className="dbt-flow"><img src={dbtMark} width="24" height="24" alt="" />
              dbt <ArrowRight aria-hidden /> MetricFlow <ArrowRight aria-hidden /> BI / MCP
            </div>
            <h3>{routes.dbt}</h3><p>{routes.dbtBody}</p>
            <a href="https://docs.getdbt.com/docs/dbt-ai/about-mcp">{routes.dbtLink}<ArrowUpRight size={16} aria-hidden /></a>
          </article>
          <article>
            <div className="dbt-flow"><img src={datusMark} width="24" height="24" alt="" />
              Apache Ossie <ArrowRight aria-hidden /> DOSI <ArrowRight aria-hidden /> Datus Agent
            </div>
            <h3>{routes.dosi}</h3><p>{routes.dosiBody}</p>
            <a href={l("/apache-ossie-converter/dbt-to-ossie/")}>{routes.dosiLink}<ArrowRight size={16} aria-hidden /></a>
          </article>
        </div>
      </div>
    </section>
  );
}

function Query({ field, select }: Choice) {
  const { project } = useT(DBT_COPY);
  const [copied, setCopied] = useState<Field | "failed" | null>(null);
  const sql = results[field].sql;
  useEffect(() => { setCopied(null); }, [field]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(sql);
      setCopied(field);
    } catch {
      setCopied("failed");
    }
  }
  return (
    <div className="dbt-query">
      <div className="dbt-toolbar">
        <span><FileCode2 size={18} aria-hidden />{project.query}</span>
        <button type="button" onClick={copy}>
          {copied === field ? <CheckCircle2 size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
          {copied === field ? project.copied : project.copy}
        </button>
      </div>
      <RegionChoice field={field} select={select} />
      <pre><code>{sql.split(/((?:shipping|billing)_region)/).map((part, i) =>
        i % 2 ? <mark key={i}>{part}</mark> : part
      )}</code></pre>
      {copied === "failed" && <p role="alert">{project.failed}</p>}
    </div>
  );
}

export default function DbtPage() {
  const { hero, project, faq, closing, crumb } = useT(DBT_COPY);
  const ui = useT(UI);
  const l = useHref();
  const locale = useLocale();
  const [field, select] = useState<Field>("shipping");
  return (
    <SiteLayout className="dbt-page">
      <Breadcrumb currentUrl={path} items={[
        {label: ui.nav.home, href: "/"}, {label: ui.nav.integrations, href: "/integrations/"}, {label: crumb},
      ]} />
      <section className="dbt-section dbt-hero" aria-labelledby="dbt-title">
        <div className="container dbt-split">
          <div>
            <span className="eyebrow"><img src={dbtMark} width="22" height="22" alt="" />{hero.label}</span>
            <h1 id="dbt-title">{hero.title}</h1>
            <p className="lead">{hero.lead}</p>
            <div className="dbt-actions">
              <a className="btn btn-primary" href={l("/book-a-demo/")}>{ui.common.bookDemo}<ArrowRight size={16} aria-hidden /></a>
              <a className="btn btn-ghost" href="#run-example">{hero.run}<ArrowDown size={16} aria-hidden /></a>
            </div>
          </div>
          <Comparison field={field} select={select} />
        </div>
      </section>
      <Routes />
      <section className="dbt-section" id="run-example" aria-labelledby="dbt-download">
        <div className="container dbt-split">
          <div>
            <span className="eyebrow"><GitBranch size={16} aria-hidden />{project.label}</span>
            <h2 id="dbt-download">{project.title}</h2>
            <p>{project.lead}</p>
            <ol>{project.steps.map(step => <li key={step}>{step}</li>)}</ol>
            <a className="btn btn-primary" href="/examples/dbt-metricflow/dbt-metric-check.zip" download>
              <Download size={17} aria-hidden />{project.download}
            </a>
            <small className="dbt-help">{project.help}</small>
          </div>
          <Query field={field} select={select} />
        </div>
      </section>
      <FAQ items={faq} currentUrl={path} maxWidth={960} />
      <section className="dbt-section dbt-alternative" aria-labelledby="dbt-closing">
        <div className="container dbt-closing">
          <div><h2 id="dbt-closing">{closing.title}</h2><p>{closing.lead}</p></div>
          <div className="dbt-actions">
            <a className="btn btn-primary" href={l("/book-a-demo/")}>{ui.common.bookDemo}<ArrowRight size={16} aria-hidden /></a>
            <a className="btn btn-ghost" href={studioCtaUrl(STUDIO_START_URL, "dbt_closing", locale)}>{ui.common.tryStudio}</a>
            <a className="dbt-link" href="https://docs.datus.ai/dev/semantic/dosi_engine/">{closing.review}<ArrowUpRight size={16} aria-hidden /></a>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
