import { ArrowLeftRight, ArrowRight, BrainCircuit, Database, FileCheck2, Layers3, Server, ShieldCheck, Users } from "lucide-react";
import FAQ from "../../../components/FAQ";
import { useHref, useT } from "../../../i18n/LocaleContext";
import { enterpriseEvaluation } from "./evaluationCopy";
import "./enterprise-evaluation.css";

const PART_ICONS = [Users, Server, Layers3];
const PILOT_ICONS = [Database, ShieldCheck, FileCheck2];

export function DeploymentBoundary() {
  const t = useT(enterpriseEvaluation).boundary;
  const l = useHref();
  return (
    <section className="section enterprise-boundary" id="deployment-boundary" aria-labelledby="deployment-boundary-title">
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">{t.eyebrow}</span>
          <h2 className="h2" id="deployment-boundary-title">{t.title}</h2>
          <p className="lead">{t.lead}</p>
        </div>
        <div className="enterprise-map" role="group" aria-labelledby="deployment-boundary-title">
          <div className="enterprise-map__zone">
            <h3><ShieldCheck size={22} aria-hidden="true" />{t.zone}</h3>
            <p>{t.zoneNote}</p>
            <div className="enterprise-map__parts">
              {t.parts.map((part, i) => {
                const Icon = PART_ICONS[i];
                return <div className="enterprise-map__part" key={part.title}><Icon size={24} aria-hidden="true" /><h4>{part.title}</h4><p>{part.body}</p></div>;
              })}
            </div>
          </div>
          <div className="enterprise-map__connections">
            {[{ ...t.sources, Icon: Database }, { ...t.model, Icon: BrainCircuit }].map(({ title, body, flow, Icon }) => (
              <div className="enterprise-map__connection" key={title}>
                <span className="enterprise-map__flow"><ArrowLeftRight size={18} aria-hidden="true" />{flow}</span>
                <div><Icon size={23} aria-hidden="true" /><h3>{title}</h3><p>{body}</p></div>
              </div>
            ))}
          </div>
        </div>
        <p className="enterprise-boundary__note">{t.note}</p>
        <div className="enterprise-links">
          <a href={l("/security/")}>{t.security}<ArrowRight size={16} aria-hidden="true" /></a>
          <a href={l("/databases/")}>{t.databases}<ArrowRight size={16} aria-hidden="true" /></a>
        </div>
      </div>
    </section>
  );
}

export function DeploymentEvaluation() {
  const t = useT(enterpriseEvaluation);
  const l = useHref();
  return (
    <>
      <section className="section enterprise-routes" aria-labelledby="enterprise-routes-title">
        <div className="container">
          <div className="section-head"><span className="eyebrow">{t.routes.eyebrow}</span><h2 className="h2" id="enterprise-routes-title">{t.routes.title}</h2></div>
          <div className="enterprise-routes__grid">
            {t.routes.cards.map(card => <div className="enterprise-route" key={card.title}><h3>{card.title}</h3><p>{card.body}</p><a className="link-arrow" href={l(card.href)}>{card.action}<ArrowRight size={16} aria-hidden="true" /></a></div>)}
          </div>
        </div>
      </section>
      <section className="section enterprise-pilot" aria-labelledby="enterprise-pilot-title">
        <div className="container">
          <div className="section-head"><span className="eyebrow">{t.pilot.eyebrow}</span><h2 className="h2" id="enterprise-pilot-title">{t.pilot.title}</h2><p className="lead">{t.pilot.lead}</p></div>
          <ol className="enterprise-pilot__steps">
            {t.pilot.steps.map((step, i) => {
              const Icon = PILOT_ICONS[i];
              return <li key={step.title}><span className="enterprise-pilot__number" aria-hidden="true">0{i + 1}</span><Icon size={27} aria-hidden="true" /><h3>{step.title}</h3><p>{step.body}</p><p className="enterprise-pilot__evidence">{step.evidence}</p></li>;
            })}
          </ol>
          <div className="enterprise-links">{t.pilot.links.map(link => <a key={link.href} href={l(link.href)}>{link.label}<ArrowRight size={16} aria-hidden="true" /></a>)}</div>
        </div>
      </section>
      <FAQ currentUrl="/products/enterprise/" items={t.faq.items} heading={t.faq.heading} lead={t.faq.lead} />
    </>
  );
}
