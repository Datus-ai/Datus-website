import { useEffect, useState, type KeyboardEvent } from "react";
import { ArrowRight, Check, CheckCheck, Copy, Database, Download, FileText, Play, Terminal } from "lucide-react";
import SiteLayout from "../../../components/SiteLayout";
import Breadcrumb from "../../../components/Breadcrumb";
import FAQ from "../../../components/FAQ";
import { useHref, useLocale, useT } from "../../../i18n/LocaleContext";
import { UI } from "../../../i18n/ui";
import { STUDIO_START_URL } from "../../../config/nav";
import { studioCtaUrl } from "../../../lib/studio-cta";
import { CLAUDE_COPY, CLAUDE_GUIDE, INSTALL_COMMANDS } from "./content";
import sample from "./example.json";
import "./style.css";

const usd = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);
const pct = (n: number) => new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 1 }).format(n);
const ARTIFACTS = "/examples/claude-code-northstar/";
export default function ClaudeCodePage() {
  const t = useT(CLAUDE_COPY), ui = useT(UI), l = useHref(), locale = useLocale();
  const [tab, setTab] = useState(0), [play, setPlay] = useState(0), [stage, setStage] = useState(2);
  const [question, setQuestion] = useState(t.demo.question), [copy, setCopy] = useState<"idle"|"ok"|"error">("idle");
  useEffect(() => {
    if (!play) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setQuestion(t.demo.question); setStage(2); return; }
    setTab(0); setStage(0); setQuestion("");
    let i = 0; const timers: ReturnType<typeof setTimeout>[] = [];
    const interval = setInterval(() => {
      i += 3; setQuestion(t.demo.question.slice(0, i));
      if (i >= t.demo.question.length) {
        clearInterval(interval); setStage(1);
        timers.push(setTimeout(() => setStage(2), 900));
      }
    }, 25);
    return () => { clearInterval(interval); timers.forEach(clearTimeout); };
  }, [play, t.demo.question]);
  function chooseTab(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next = event.key === "Home" ? 0 : event.key === "End" ? 1 : ["ArrowLeft","ArrowRight"].includes(event.key) ? 1-index : null;
    if (next !== null) { event.preventDefault(); setTab(next); document.getElementById("claude-tab-"+next)?.focus(); }
  }
  async function copyCommands() { try { await navigator.clipboard.writeText(INSTALL_COMMANDS); setCopy("ok"); } catch { setCopy("error"); } }
  const icons = [FileText, CheckCheck, Terminal];
  return <SiteLayout className="claude-integration">
    <Breadcrumb currentUrl="/integrations/claude-code/" items={[{label:ui.nav.home,href:"/"},{label:ui.nav.integrations,href:"/integrations/"},{label:t.breadcrumb}]}/>
    <section className="cc-section cc-hero" aria-labelledby="cc-title"><div className="container cc-hero-grid">
      <div><span className="eyebrow">{t.eyebrow}</span><h1 id="cc-title">{t.title}</h1><p className="lead">{t.lead}</p>
        <div className="cc-actions"><a className="btn btn-primary" href={l("/book-a-demo/")}>{ui.common.bookDemo}<ArrowRight size={16}/></a><a className="btn btn-ghost" href="#try-example">{t.example}</a></div>
        <a className="cc-text-link" href={CLAUDE_GUIDE} target="_blank" rel="noopener noreferrer">{t.guide}<ArrowRight size={14}/></a>
      </div>
      <div className="cc-terminal" aria-label={t.demo.label}>
        <div className="cc-terminal-bar"><span className="cc-dots"><i/><i/><i/></span><strong>{t.demo.workspace}</strong><span>MCP</span></div>
        <div className="cc-terminal-body"><div className="cc-example-label">{t.demo.label}</div><p className="cc-question"><span>❯</span>{question}<b aria-hidden="true">{stage<2?"▌":""}</b></p>
          <ol className="cc-trace">{t.demo.stages.map((text,i)=><li key={text} className={stage>=i?"is-done":""}><Check size={12}/>{text}</li>)}</ol>
          <div className="cc-demo-tabs" role="tablist" aria-label={t.example}>{t.demo.tabs.map((label,i)=><button key={label} id={"claude-tab-"+i} role="tab" type="button" aria-selected={tab===i} aria-controls={"claude-panel-"+i} tabIndex={tab===i?0:-1} onClick={()=>setTab(i)} onKeyDown={e=>chooseTab(e,i)}>{label}</button>)}</div>
          <div id="claude-panel-0" role="tabpanel" aria-labelledby="claude-tab-0" hidden={tab!==0} className="cc-result" aria-live="polite">
            {stage<2?<p className="cc-working">{t.demo.working}</p>:<><h2>{t.demo.answer}</h2><table><thead><tr>{t.demo.columns.map(c=><th key={c}>{c}</th>)}</tr></thead><tbody>{sample.rows.map(r=><tr key={r.customer_id}><td>{r.full_name}<small>#{r.customer_id}</small></td><td>{usd(r.customer_margin)}</td><td>{r.customer_orders}</td><td>{pct(r.customer_return_rate)}</td></tr>)}</tbody></table></>}
          </div>
          <div id="claude-panel-1" role="tabpanel" aria-labelledby="claude-tab-1" hidden={tab!==1} className="cc-definition"><code>{t.demo.rule}</code><ul>{t.demo.criteria.map(c=><li key={c}><Check size={13}/>{c}</li>)}</ul><p>{t.demo.formula}</p><small>{t.demo.period}</small></div>
          <div className="cc-demo-footer"><span>{t.demo.result}</span><button type="button" disabled={stage<2} onClick={()=>setPlay(p=>p+1)}><Play size={12}/>{t.demo.replay}</button></div>
          <a className="cc-sql-link" href={ARTIFACTS+"selection.sql"} download><Download size={13}/>{t.demo.sql}</a>
        </div>
      </div>
    </div></section>
    <section className="cc-section cc-alt" aria-labelledby="cc-architecture-title"><div className="container"><div className="cc-heading"><span className="eyebrow">{t.architecture.eyebrow}</span><h2 id="cc-architecture-title">{t.architecture.title}</h2><p>{t.architecture.lead}</p></div>
      <div className="cc-architecture">{t.architecture.blocks.map((b,i)=>{const Icon=icons[i];return <div key={b.title} className="cc-architecture-step"><div><Icon size={24}/><span>0{i+1}</span></div><h3>{b.title}</h3><p>{b.body}</p>{i<2&&<ArrowRight className="cc-flow-arrow" size={21}/>}</div>;})}</div><div className="cc-data-line"><Database size={17}/>{t.architecture.warehouse}</div>
    </div></section>
    <section className="cc-section" aria-labelledby="cc-work-title"><div className="container"><div className="cc-heading"><span className="eyebrow">{t.work.eyebrow}</span><h2 id="cc-work-title">{t.work.title}</h2></div><div className="cc-cards">{t.work.items.map((item,i)=><article key={item.title}><span className="cc-card-number">0{i+1}</span><h3>{item.title}</h3><p>{item.body}</p><a href={l(item.href)}>{item.link}<ArrowRight size={14}/></a></article>)}</div></div></section>
    <section className="cc-section cc-alt" id="try-example" aria-labelledby="cc-setup-title"><div className="container"><div className="cc-heading"><span className="eyebrow">{t.setup.eyebrow}</span><h2 id="cc-setup-title">{t.setup.title}</h2></div><div className="cc-setup-grid"><ol className="cc-steps">{t.setup.steps.map((s,i)=><li key={s.title}><span>{i+1}</span><div><h3>{s.title}</h3><p>{s.body}</p></div></li>)}</ol><div className="cc-install"><div><Terminal size={16}/>{t.setup.commands}<button type="button" onClick={copyCommands}><Copy size={14}/>{copy==="ok"?t.setup.copied:copy==="error"?t.setup.failed:t.setup.copy}</button></div><pre>{INSTALL_COMMANDS}</pre><div className="cc-install-links"><a href={ARTIFACTS+"northstar-example.zip"} download><Download size={15}/>{t.setup.download}</a><a href={ARTIFACTS+"provenance.json"} target="_blank" rel="noopener noreferrer">{t.setup.evidence}<ArrowRight size={13}/></a></div></div></div></div></section>
    <section className="cc-section" aria-labelledby="cc-ownership-title"><div className="container"><div className="cc-heading"><span className="eyebrow">{t.ownership.eyebrow}</span><h2 id="cc-ownership-title">{t.ownership.title}</h2></div><div className="cc-cards cc-boundaries">{t.ownership.items.map(item=><article key={item.title}><h3>{item.title}</h3><p>{item.body}</p>{"link"in item&&item.link&&<a href={l("/models/")}>{item.link}<ArrowRight size={14}/></a>}</article>)}</div></div></section>
    <FAQ items={t.faqs} currentUrl="/integrations/claude-code/" maxWidth={1000}/>
    <section className="cc-section cc-closing"><div className="container"><div><h2>{t.closing.title}</h2><p>{t.closing.lead}</p></div><div className="cc-actions"><a className="btn btn-primary" href={l("/book-a-demo/")}>{ui.common.bookDemo}<ArrowRight size={16}/></a><a className="btn btn-ghost" href={studioCtaUrl(STUDIO_START_URL,"claude_code_closing",locale)}>{ui.common.tryStudio}</a><a className="cc-text-link" href={l("/products/cli/")}>{t.closing.agent}<ArrowRight size={14}/></a></div></div></section>
  </SiteLayout>;
}
