import { useId, useState, type KeyboardEvent } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Braces,
  Check,
  FileSearch,
  GitBranch,
  LayoutDashboard,
  MousePointer2,
  ShieldCheck,
} from "lucide-react";
import SiteLayout from "../../../components/SiteLayout";
import Breadcrumb from "../../../components/Breadcrumb";
import FAQ from "../../../components/FAQ";
import { UI } from "../../../i18n/ui";
import { useHref, useT } from "../../../i18n/LocaleContext";
import { TABLEAU_CONTENT } from "./content";
import "./style.css";

const README =
  "https://github.com/Datus-ai/Datus-Plugins/blob/main/datus-tableau-plugin/README.md";
const QUICKSTART = "https://docs.datus.ai/latest/getting_started/Quickstart/";

function keyboardTab(
  event: KeyboardEvent<HTMLButtonElement>,
  index: number,
  count: number,
  select: (next: number) => void,
) {
  const next =
    event.key === "ArrowRight"
      ? (index + 1) % count
      : event.key === "ArrowLeft"
        ? (index + count - 1) % count
        : event.key === "Home"
          ? 0
          : event.key === "End"
            ? count - 1
            : null;

  if (next === null) {
    return;
  }

  event.preventDefault();
  select(next);
  event.currentTarget.parentElement?.querySelectorAll("button")[next]?.focus();
}

function SourceFlow() {
  const t = useT(TABLEAU_CONTENT);
  const icons = [LayoutDashboard, Braces, GitBranch, ShieldCheck];

  return (
    <figure className="tb-source-flow" aria-label={t.heroLabel}>
      {t.heroNodes.map((node, index) => {
        const Icon = icons[index];

        return (
          <div className="tb-flow-row" key={node}>
            <span className="tb-flow-icon">
              {index === 0 ? (
                <img
                  src="/integrations/logos/tableau.svg"
                  width="32"
                  height="32"
                  alt=""
                />
              ) : (
                <Icon size={26} />
              )}
            </span>
            <span>{node}</span>
            {index < t.heroNodes.length - 1 && (
              <div className="tb-vertical-flow" aria-hidden="true">
                <i />
              </div>
            )}
          </div>
        );
      })}
      <figcaption>{t.heroNote}</figcaption>
    </figure>
  );
}

function Workflow() {
  const t = useT(TABLEAU_CONTENT).workflow;
  const [active, setActive] = useState(0);
  const id = useId();
  const panel = t.panels[active];

  return (
    <section className="tb-section tb-band" id="workflow">
      <div className="container">
        <div className="tb-section-heading">
          <span className="eyebrow">{t.eyebrow}</span>
          <h2>{t.title}</h2>
          <p>{t.lead}</p>
        </div>
        <div className="tb-tabs" role="tablist" aria-label={t.title}>
          {t.tabs.map((tab, index) => (
            <button
              key={tab}
              type="button"
              role="tab"
              id={`${id}-tab-${index}`}
              aria-selected={active === index}
              aria-controls={`${id}-panel`}
              tabIndex={active === index ? 0 : -1}
              onClick={() => setActive(index)}
              onKeyDown={(event) =>
                keyboardTab(event, index, t.tabs.length, setActive)
              }
            >
              <span>0{index + 1}</span>
              {tab}
              <MousePointer2 size={15} />
            </button>
          ))}
        </div>
        <div
          className="tb-workflow-panel"
          id={`${id}-panel`}
          role="tabpanel"
          aria-labelledby={`${id}-tab-${active}`}
          tabIndex={0}
        >
          <div>
            <h3>{panel.title}</h3>
            <p>{panel.body}</p>
            <ul>
              {panel.labels.map((label) => (
                <li key={label}>
                  <Check size={16} />
                  {label}
                </li>
              ))}
            </ul>
          </div>
          <div className="tb-code-window">
            <div className="tb-window-head">
              <span>Tableau → Datus</span>
              <Braces size={16} />
            </div>
            <pre tabIndex={0}>{panel.code}</pre>
          </div>
        </div>
        <p className="tb-note">{t.note}</p>
        <a className="tb-link" href={README} target="_blank" rel="noopener noreferrer">
          {t.docs}
          <ArrowUpRight size={16} />
        </a>
      </div>
    </section>
  );
}

function Evidence() {
  const t = useT(TABLEAU_CONTENT).evidence;
  const icons = [FileSearch, GitBranch, ShieldCheck];

  return (
    <section className="tb-section" id="evidence">
      <div className="container">
        <div className="tb-section-heading">
          <span className="eyebrow">{t.eyebrow}</span>
          <h2>{t.title}</h2>
          <p>{t.lead}</p>
        </div>
        <div className="tb-value-grid">
          {t.cards.map((card, index) => {
            const Icon = icons[index];

            return (
              <article key={card.title}>
                <Icon size={28} />
                <h3>{card.title}</h3>
                <p>{card.body}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Limits() {
  const t = useT(TABLEAU_CONTENT).limits;

  return (
    <section className="tb-section tb-tinted" id="limits">
      <div className="container">
        <div className="tb-section-heading">
          <span className="eyebrow">{t.eyebrow}</span>
          <h2>{t.title}</h2>
        </div>
        <ul className="tb-limits">
          {t.items.map((item) => (
            <li key={item.title}>
              <ShieldCheck size={20} />
              <div>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function RelatedWorkflows() {
  const t = useT(TABLEAU_CONTENT).workflows;

  return (
    <section className="tb-section" id="workflows">
      <div className="container">
        <div className="tb-section-heading">
          <span className="eyebrow">{t.eyebrow}</span>
          <h2>{t.title}</h2>
          <p>{t.lead}</p>
        </div>
        <div className="tb-value-grid tb-two-grid">
          {t.cards.map((card) => (
            <article key={card.name}>
              <span className="tb-badge">{card.label}</span>
              <h3 className="tb-skill-name">{card.name}</h3>
              <p>{card.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Setup() {
  const t = useT(TABLEAU_CONTENT).setup;

  return (
    <section className="tb-section tb-band" id="try-locally">
      <div className="container tb-setup">
        <div className="tb-section-heading">
          <span className="eyebrow">{t.eyebrow}</span>
          <h2>{t.title}</h2>
          <a className="tb-link" href={README} target="_blank" rel="noopener noreferrer">
            {t.link}
            <ArrowUpRight size={16} />
          </a>
        </div>
        <div>
          <p>{t.lead}</p>
          <ol>
            {t.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <div className="tb-code-window">
            <div className="tb-window-head">
              <span>Terminal</span>
              <Braces size={16} />
            </div>
            <pre tabIndex={0}>{t.code}</pre>
          </div>
          <div className="tb-try-prompt">
            <h3>{t.promptLabel}</h3>
            <p>{t.prompt}</p>
          </div>
          <p className="tb-note">{t.note}</p>
          <a
            className="tb-link tb-quickstart-link"
            href={QUICKSTART}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t.quickstartLabel}
            <ArrowUpRight size={16} />
          </a>
        </div>
      </div>
    </section>
  );
}

export default function TableauPage() {
  const t = useT(TABLEAU_CONTENT);
  const ui = useT(UI);
  const l = useHref();

  return (
    <SiteLayout className="tableau-page" staggerSections>
      <Breadcrumb
        currentUrl="/integrations/tableau/"
        items={[
          { label: ui.nav.home, href: "/" },
          { label: ui.nav.integrations, href: "/integrations/" },
          { label: "Tableau" },
        ]}
      />
      <section className="container tb-hero">
        <div>
          <div className="tb-kicker">
            <span className="eyebrow">{t.eyebrow}</span>
            <span className="tb-status">{t.status}</span>
          </div>
          <h1>{t.title}</h1>
          <p>{t.lead}</p>
          <div className="tb-actions">
            <a className="btn btn-primary btn-lg" href="#try-locally">
              {t.primary}
              <ArrowRight size={17} />
            </a>
            <a
              className="tb-link"
              href={README}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t.secondary}
              <ArrowUpRight size={16} />
            </a>
          </div>
        </div>
        <SourceFlow />
      </section>
      <Workflow />
      <Evidence />
      <Limits />
      <RelatedWorkflows />
      <Setup />
      <FAQ
        items={t.faqs}
        heading={t.faqTitle}
        currentUrl="/integrations/tableau/"
      />
      <section className="tb-section tb-tinted">
        <div className="container tb-closing">
          <h2>{t.closingTitle}</h2>
          <p>{t.closingLead}</p>
          <a
            className="btn btn-primary btn-lg"
            href={README}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t.closingCta}
            <ArrowUpRight size={17} />
          </a>
        </div>
      </section>
      <section className="container tb-related">
        <h2>{t.relatedTitle}</h2>
        {t.related.map((item) => (
          <a key={item.href} className="tb-link" href={l(item.href)}>
            {item.title}
            <ArrowUpRight size={15} />
          </a>
        ))}
      </section>
    </SiteLayout>
  );
}
