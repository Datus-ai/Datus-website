import { useState } from "react";
import {
  ArrowDown, ArrowRight, ArrowUpRight, Check, Copy, Database, FolderOpen,
  MessageSquare, PlaneLanding, PlaneTakeoff, Server, ShieldCheck, Sparkles,
} from "lucide-react";
import Breadcrumb from "../../../components/Breadcrumb";
import ProductInterfacePreview from "../../../components/ProductInterfacePreview";
import SiteLayout from "../../../components/SiteLayout";
import { SLACK_URL, STUDIO_START_URL } from "../../../config/nav";
import { useHref, useLocale, useT } from "../../../i18n/LocaleContext";
import { UI } from "../../../i18n/ui";
import { studioCtaUrl } from "../../../lib/studio-cta";
import { studioPage } from "./content";
import "./style.css";

// Small fictional samples. The Studio project has its own data.
const flights = [
  { from: "ATL", to: "BOS", departure: 18, arrival: 10 },
  { from: "ATL", to: "JFK", departure: 12, arrival: 14 },
  { from: "ATL", to: "MIA", departure: 6, arrival: 4 },
  { from: "BOS", to: "ATL", departure: 9, arrival: 4 },
  { from: "JFK", to: "ATL", departure: 1, arrival: 2 },
  { from: "MIA", to: "ATL", departure: 16, arrival: 12 },
];
const chartMax = Math.max(...flights.flatMap(row => [row.departure, row.arrival]));

function FlightExample() {
  const { flight: t } = useT(studioPage);
  const ui = useT(UI);
  const [outbound, setOutbound] = useState(true);
  const sample = flights.filter(row => (outbound ? row.from : row.to) === "ATL");
  const delays = sample.map(row => outbound ? row.departure : row.arrival);
  const mean = delays.reduce((a, b) => a + b, 0) / delays.length;
  return (
    <figure className="st-flight" aria-labelledby="flight-question">
      <figcaption>
        <strong><img src="/brand-mark.svg" alt="" width="21" height="21" />{ui.products.studio}</strong>
        <span>{t.label}</span>
      </figcaption>
      <div className="st-answer">
        <p id="flight-question">{t.question}</p>
        <div className="st-toggle" role="group" aria-label={t.choose}>
          <button type="button" aria-pressed={outbound} onClick={() => setOutbound(true)}>
            <PlaneTakeoff size={17} aria-hidden />{t.departures}
          </button>
          <button type="button" aria-pressed={!outbound} onClick={() => setOutbound(false)}>
            <PlaneLanding size={17} aria-hidden />{t.arrivals}
          </button>
        </div>
        <div className="st-summary" role="status" aria-atomic="true">
          <div><small>{t.explanation}</small><strong>{mean} <span>{t.unit}</span></strong></div>
          <p>{outbound ? t.origin : t.destination}</p>
        </div>
        <ul className="st-routes">
          {sample.map(({ from, to }, i) => (
            <li key={from + to}>
              <span><b>{from}</b> → <b>{to}</b></span>
              <div aria-hidden="true"><i style={{ width: delays[i] / chartMax * 100 + "%" }} /></div>
              <strong>{delays[i]} {t.unit}</strong>
            </li>
          ))}
        </ul>
        <div className="st-proof">
          <span>({delays.join(" + ")}) ÷ {sample.length} = {mean}</span>
          <a href="#flight-project">{t.try}<ArrowDown size={15} aria-hidden /></a>
        </div>
      </div>
    </figure>
  );
}

function StudioLink({ tag, label }: {tag: string; label: string}) {
  const locale = useLocale();
  return (
    <a className="btn btn-primary" target="_blank" rel="noopener noreferrer"
      href={studioCtaUrl(STUDIO_START_URL, tag, locale)}>
      {label}<ArrowUpRight size={17} aria-hidden />
    </a>
  );
}

function FlightProject() {
  const { start: t } = useT(studioPage);
  const l = useHref();
  const [feedback, setFeedback] = useState<"ready" | "copied" | "manual">("ready");
  async function copyQuestion() {
    try {
      await navigator.clipboard.writeText(t.prompt);
      setFeedback("copied");
    } catch {
      setFeedback("manual");
    }
  }
  return (
    <section id="flight-project" className="st-block st-alt" aria-labelledby="flight-start">
      <div className="container st-split">
        <div>
          <span className="eyebrow">{t.label}</span>
          <h2 id="flight-start">{t.heading}</h2>
          <p className="st-lead">{t.open}</p>
          <strong className="st-project"><FolderOpen size={20} aria-hidden />{t.project}</strong>
          <p className="st-detail">{t.check}</p>
          <a className="st-link" href={l("/solutions/ontology/")}>{t.ontology}<ArrowRight size={16} aria-hidden /></a>
        </div>
        <div className="st-prompt">
          <strong><MessageSquare size={18} aria-hidden />{t.promptLabel}</strong>
          <p>{t.prompt}</p>
          <div className="st-actions">
            <button type="button" className="btn btn-ghost" onClick={copyQuestion}>
              {feedback === "copied" ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
              <span aria-live="polite">{feedback === "copied" ? t.copied : t.copy}</span>
            </button>
            <StudioLink tag="studio_flight_project" label={t.launch} />
          </div>
          {feedback === "manual" && <small role="alert">{t.manual}</small>}
          <small>{t.note}</small>
        </div>
      </div>
    </section>
  );
}

function WorkspaceTour() {
  const { workspace: t } = useT(studioPage);
  const l = useHref();
  const [step, setStep] = useState(0);
  return (
    <section className="st-block studio-product-preview" aria-labelledby="studio-workspace">
      <div className="container st-tour">
        <div>
          <span className="eyebrow">{t.label}</span>
          <h2 id="studio-workspace">{t.title}</h2>
          <p className="st-detail">{t.lead}</p>
          <ol>
            {t.steps.map((text, i) => (
              <li key={text}>
                <button type="button" aria-pressed={step === i} onClick={() => setStep(i)}>
                  <span>{i + 1}</span>{text}
                </button>
              </li>
            ))}
          </ol>
          <p className="st-evidence" role="status">{t.evidence[step]}</p>
          <a className="st-link" href={l("/solutions/semantic-layer/")}>{t.semantic}<ArrowRight size={16} aria-hidden /></a>
        </div>
        <ProductInterfacePreview kind="studio" studioStep={step} onStudioStepChange={setStep} />
      </div>
    </section>
  );
}

export default function StudioPage() {
  const { hero, team } = useT(studioPage);
  const ui = useT(UI);
  const l = useHref();
  return (
    <SiteLayout className="studio-page">
      <Breadcrumb currentUrl="/products/studio/" items={[
        {label: ui.nav.home, href: "/"}, {label: ui.nav.products, noSchema: true}, {label: ui.products.studio},
      ]} />
      <section className="st-block st-hero" aria-labelledby="studio-title">
        <div className="container st-split">
          <div>
            <span className="eyebrow"><Sparkles size={17} aria-hidden />{ui.products.studio}</span>
            <h1 id="studio-title">{hero.title}</h1>
            <p className="st-lead">{hero.lead}</p>
            <div className="st-actions">
              <StudioLink tag="studio_hero_signup" label={ui.common.tryStudio} />
              <a className="btn btn-ghost" href={l("/book-a-demo/")}>{ui.common.bookDemo}<ArrowRight size={16} aria-hidden /></a>
            </div>
            <small>{hero.sample}</small>
          </div>
          <FlightExample />
        </div>
      </section>
      <FlightProject />
      <WorkspaceTour />
      <section className="st-block st-alt" aria-labelledby="studio-team-title">
        <div className="container">
          <div className="st-split">
            <div>
              <span className="eyebrow">{team.label}</span>
              <h2 id="studio-team-title">{team.title}</h2>
              <p className="st-lead">{team.lead}</p>
              <div className="st-actions">
                <a className="btn btn-primary" href={l("/book-a-demo/")}>{ui.common.bookDemo}<ArrowRight size={17} aria-hidden /></a>
                <a className="btn btn-ghost" href={l("/products/enterprise/#contact")}>{team.contact}</a>
              </div>
            </div>
            <div className="st-links">
              <a href={l("/databases/")}><Database aria-hidden />{team.warehouse}<ArrowRight aria-hidden /></a>
              <a href={l("/security/")}><ShieldCheck aria-hidden />{team.access}<ArrowRight aria-hidden /></a>
              <a href={l("/products/enterprise/")}><Server aria-hidden />{team.enterprise}<ArrowRight aria-hidden /></a>
            </div>
          </div>
          <div className="st-actions st-ending">
            <strong>{team.start}</strong>
            <StudioLink tag="studio_closing_signup" label={ui.common.tryStudio} />
            <a className="st-link" target="_blank" rel="noopener noreferrer" href={SLACK_URL}>{team.support}<ArrowUpRight size={16} aria-hidden /></a>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
