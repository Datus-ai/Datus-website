import { useState, type KeyboardEvent } from 'react';
import { ArrowUp, Bot, Check, Database, FileText, Search, SlidersHorizontal } from 'lucide-react';
import { NORTHSTAR_REPORT } from '../../../content/northstarReport';
import { useT } from '../../../i18n/LocaleContext';
import { RETAIL_CONTENT } from './content';
const customers=NORTHSTAR_REPORT.customers;
const premier=customers.filter(c=>c.premier_a);
const money=(v:number)=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(v);
const total=premier.reduce((sum,c)=>sum+(c.margin??0),0);
const orders=premier.reduce((sum,c)=>sum+c.orders,0);
export function CustomerPlot(){
 const t=useT(RETAIL_CONTENT);
 return <svg className="retail-plot" viewBox="0 0 550 290" role="img" aria-label={t.chartTitle}>
  <rect x="286" y="22" width="222" height="153" fill="currentColor" opacity=".045"/>
  {[0,3000,6000,9000].map(v=><g key={v}><path d={`M58 ${250-v/40}H510`} stroke="currentColor" opacity=".12"/><text x="49" y={254-v/40} textAnchor="end">{v/1000}k</text></g>)}
  <path d="M286 22V250M58 175H510" stroke="currentColor" strokeDasharray="4 5" opacity=".4"/>
  {[0,3,6,9,12].map(v=><text key={v} x={58+v*38} y="271" textAnchor="middle">{v}</text>)}
  {customers.filter(c=>c.margin!==null).map(c=><g key={c.customer_id}><circle cx={58+c.orders*38} cy={250-(c.margin??0)/40} r={c.premier_a?9:6} className={c.premier_a?'retail-dot--yes':'retail-dot'}><title>{c.full_name}: {money(c.margin??0)}, {c.orders}</title></circle>{(c.premier_a||c.full_name==='Lucas Martin')&&<text className="retail-plot-name" x={70+c.orders*38} y={(c.customer_id===5?274:244)-(c.margin??0)/40}>{c.full_name.split(' ')[0]}</text>}</g>)}
  <text x="285" y="289" textAnchor="middle">{t.axisX}</text>
 </svg>;
}
export function RetailHeroWorkspace(){
 const t=useT(RETAIL_CONTENT);
 return <div className="retail-workspace retail-workspace--hero"><div className="retail-workspace-top"><img src="/brand-mark.svg" width="22" height="22" alt="Datus"/><strong>{t.workspace}</strong><span>{t.demoBadge}</span></div><div className="retail-workspace-body"><div className="retail-kpis"><div><small>{t.customerCount}</small><strong>{premier.length}</strong></div><div><small>{t.marginLabel}</small><strong>{money(total)}</strong></div><div><small>{t.ordersLabel}</small><strong>{orders}</strong></div></div><div className="retail-chart-heading"><strong>{t.chartTitle}</strong><SlidersHorizontal size={15} aria-hidden/></div><CustomerPlot/><div className="retail-workspace-insight"><Bot size={20} aria-hidden/><p>{t.experiences[2].answer}</p></div><div className="retail-definition"><Check size={14} aria-hidden/>{t.metricLabel}</div></div></div>;
}
export function RetailQuestions(){
 const t=useT(RETAIL_CONTENT),[selected,setSelected]=useState(0);
 const item=t.experiences[selected];
 const keyboard=(e:KeyboardEvent<HTMLButtonElement>,i:number)=>{let n=e.key==='ArrowRight'?(i+1)%3:e.key==='ArrowLeft'?(i+2)%3:e.key==='Home'?0:e.key==='End'?2:null;if(n===null)return;e.preventDefault();setSelected(n);e.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('button')[n]?.focus();};
 return <section className="section container retail-question-section" aria-labelledby="retail-questions-title"><span className="eyebrow">{t.eyebrow}</span><h2 id="retail-questions-title">{t.experienceTitle}</h2><p className="lead">{t.experienceLead}</p><div className="retail-question-tabs" role="tablist" aria-label={t.filterLabel}>{t.experiences.map((x,i)=><button key={x.title} type="button" role="tab" id={`retail-tab-${i}`} aria-controls="retail-question-panel" aria-selected={selected===i} tabIndex={selected===i?0:-1} onKeyDown={e=>keyboard(e,i)} onClick={()=>setSelected(i)}><span>{String(i+1).padStart(2,'0')}</span>{x.title}</button>)}</div><div id="retail-question-panel" role="tabpanel" aria-labelledby={`retail-tab-${selected}`} className="retail-question-panel"><div className="retail-question-copy"><Search size={30} aria-hidden/><h3>{item.question}</h3><p>{item.answer}</p><div className="retail-definition"><Database size={15} aria-hidden/>{t.sourceLabel}</div><div className="retail-definition"><FileText size={15} aria-hidden/>{t.metricLabel}</div></div><div className="retail-workspace"><div className="retail-workspace-top"><Bot size={19} aria-hidden/><strong>{t.askLabel}</strong><span>{t.resultLabel}</span></div><div className="retail-workspace-body"><div className="retail-prompt">{item.question}<ArrowUp size={16} aria-hidden/></div>{selected===0?<CustomerPlot/>:selected===1?<div className="retail-margin-bars">{premier.map(c=><div key={c.customer_id}><span>{c.full_name}</span><strong>{money(c.margin??0)}</strong><i><b style={{width:`${(c.margin??0)/Math.max(...premier.map(x=>x.margin??0))*100}%`}}/></i></div>)}</div>:<div className="retail-return-proof"><strong>33.3%</strong><div className="retail-order-dots" aria-label="3 / 9">{Array.from({length:9},(_,i)=><i key={i} className={i<3?'is-returned':''}/>)}</div><span>3 / 9</span><p>{t.ruleText}</p></div>}<p className="retail-workspace-result" aria-live="polite">{item.answer}</p></div></div></div><p className="retail-note">{t.demoNote}</p></section>;
}
