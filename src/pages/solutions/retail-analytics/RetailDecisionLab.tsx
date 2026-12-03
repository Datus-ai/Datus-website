import { useState } from 'react';
import { ArrowRight, Check, ClipboardCheck, FileText, ReceiptText, Users, X } from 'lucide-react';
import { NORTHSTAR_REPORT } from '../../../content/northstarReport';
import { useT } from '../../../i18n/LocaleContext';
import { RETAIL_CONTENT } from './content';
const money=(v:number)=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2}).format(v);
export function RetailTeamBrief(){
 const t=useT(RETAIL_CONTENT),icons=[Users,ReceiptText,FileText];
 return <section className="container retail-team-brief"><h2>{t.roleTitle}</h2><div>{t.roles.map((role,i)=>{const Icon=icons[i];return <article key={role.role}><Icon size={25} aria-hidden/><span>{role.role}</span><h3>{role.task}</h3><p>{role.question}</p></article>;})}</div></section>;
}
export default function RetailDecisionLab(){
 const t=useT(RETAIL_CONTENT).decision,[higher,setHigher]=useState(false);
 const cohort=NORTHSTAR_REPORT.customers.filter(c=>higher?c.premier_b:c.premier_a);
 const daniel=NORTHSTAR_REPORT.customers.find(c=>c.full_name==='Daniel Brooks')!;
 const margin=cohort.reduce((s,c)=>s+(c.margin??0),0);
 return <section className="section retail-decision-band" aria-labelledby="retail-decision-title"><div className="container"><div className="retail-decision-head"><div><span className="eyebrow">{t.eyebrow}</span><h2 id="retail-decision-title">{t.title}</h2></div><p className="lead">{t.lead}</p></div><div className="retail-decision-desk"><div className="retail-decision-toolbar"><span><ClipboardCheck size={18} aria-hidden/>{t.owner}</span><small>{t.snapshot}</small></div><div className="retail-decision-layout"><div className="retail-decision-main"><div className="retail-decision-request"><img src="/brand-mark.svg" width="25" height="25" alt="Datus"/><p>{t.prompt}</p></div><div role="group" aria-label={t.policyLabel} className="retail-policy-switch">{t.policies.map((label,i)=><button type="button" key={label} aria-pressed={higher===(i===1)} onClick={()=>setHigher(i===1)}>{label}</button>)}</div><div className="retail-decision-metrics" aria-live="polite"><div><small>{t.metric}</small><strong>{cohort.length}<span>/ {NORTHSTAR_REPORT.customers.length}</span></strong></div><div><small>{t.margin}</small><strong>{money(margin)}</strong></div></div><div className="retail-customer-chips">{cohort.map(c=><div key={c.customer_id}><span>{c.full_name.split(' ').map(x=>x[0]).join('')}</span><b>{c.full_name}</b><small>{money(c.margin??0)}</small></div>)}</div><article className={`retail-daniel-card ${higher?'is-excluded':''}`}><div><span className="retail-avatar">DB</span><strong>{daniel.full_name}</strong>{higher?<X size={17} aria-hidden/>:<Check size={17} aria-hidden/>}</div><small>{higher?t.excluded:t.kept}</small><p>{t.reason}</p></article></div><aside className="retail-review-slip"><span className="eyebrow">{t.focus}</span><h3>{t.reviewTitle}</h3><ul>{t.checks.map(c=><li key={c}><Check size={16} aria-hidden/>{c}</li>)}</ul><div className="retail-review-next"><ArrowRight size={23} aria-hidden/><h4>{t.next}</h4><p>{t.nextBody}</p></div></aside></div></div><p className="retail-note">{t.note}</p></div></section>;
}

export function RetailDataMap(){
 const all=useT(RETAIL_CONTENT),t=all.dataMap;
 const lucas=NORTHSTAR_REPORT.customers.find(c=>c.full_name==='Lucas Martin')!;
 return <div className="retail-data-map"><div className="retail-data-records"><article><Users size={23} aria-hidden/><div><small>{t.customer}</small><strong>{t.customerDetail}</strong></div></article><article><ReceiptText size={23} aria-hidden/><div><small>{t.orders}</small><strong>{lucas.orders}</strong></div><div className="retail-mini-receipts" aria-hidden>{Array.from({length:9},(_,i)=><i key={i}/>)}</div></article><article><ReceiptText size={23} aria-hidden/><div><small>{t.returns}</small><strong>{lucas.returned_orders}</strong></div><div className="retail-mini-receipts" aria-hidden>{Array.from({length:3},(_,i)=><i key={i}/>)}</div></article><p>{t.join}</p></div><ArrowRight className="retail-data-connector" size={30} aria-hidden/><div className="retail-data-definition"><span className="eyebrow">{t.definition}</span><h3>{t.title}</h3><p>{all.ruleText}</p><div><ClipboardCheck size={20} aria-hidden/>{t.result}</div></div></div>;
}
