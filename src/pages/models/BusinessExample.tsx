import { useState, type KeyboardEvent } from "react";
import { Check, MessageSquare } from "lucide-react";
import { useT } from "../../i18n/LocaleContext";
import { ANALYSIS_COPY } from "./analysis-copy";
import sample from "./northstar-example.json";

export default function BusinessExample({ question, id }: { question: string; id: string }) {
  const t = useT(ANALYSIS_COPY), [tab, setTab] = useState(0);
  const usd = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);
  function choose(e: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next = e.key === "Home" ? 0 : e.key === "End" ? 1 : ["ArrowLeft", "ArrowRight"].includes(e.key) ? 1-index : null;
    if (next !== null) { e.preventDefault(); setTab(next); document.getElementById(`${id}-tab-${next}`)?.focus(); }
  }
  return <div className="provider-example">
    <div className="provider-example-title"><MessageSquare size={17}/>{t.sample}</div>
    <blockquote>{question}</blockquote>
    <div className="provider-tabs" role="tablist" aria-label={t.sample}>{t.tabs.map((label,i)=><button type="button" role="tab" key={label} id={`${id}-tab-${i}`} aria-controls={`${id}-panel-${i}`} aria-selected={tab===i} tabIndex={tab===i?0:-1} onClick={()=>setTab(i)} onKeyDown={e=>choose(e,i)}>{label}</button>)}</div>
    <div className="analysis-example-panel" role="tabpanel" id={`${id}-panel-0`} aria-labelledby={`${id}-tab-0`} hidden={tab!==0}>
      <h2>{t.answer}</h2><p>{t.answerBody}</p>
      <table><thead><tr>{t.columns.map(text=><th key={text}>{text}</th>)}</tr></thead><tbody>{sample.rows.map(row=><tr key={row.customer_id}><td>{row.full_name}</td><td>{usd(row.customer_margin)}</td><td>{row.customer_orders}</td></tr>)}</tbody></table>
    </div>
    <div className="analysis-example-panel analysis-example-evidence" role="tabpanel" id={`${id}-panel-1`} aria-labelledby={`${id}-tab-1`} hidden={tab!==1}>
      {t.evidence.map(item=><div key={item.title}><Check size={16}/><div><h3>{item.title}</h3><p>{item.body}</p></div></div>)}
    </div>
  </div>;
}
