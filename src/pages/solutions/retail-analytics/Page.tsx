import { useState } from 'react';
import { ArrowRight, ArrowUpRight, Bot, Check, Database, FileText, MessageSquare, Monitor, Store, X } from 'lucide-react';
import Breadcrumb from '../../../components/Breadcrumb';
import FAQ from '../../../components/FAQ';
import SiteLayout from '../../../components/SiteLayout';
import { NORTHSTAR_REPORT } from '../../../content/northstarReport';
import { useHref, useLocale, useT } from '../../../i18n/LocaleContext';
import { UI } from '../../../i18n/ui';
import { STUDIO_LOGIN_URL } from '../../../config/nav';
import { studioCtaUrl } from '../../../lib/studio-cta';
import { RETAIL_CONTENT } from './content';
import './style.css';
const route='/solutions/retail-analytics/';
const lucas=NORTHSTAR_REPORT.customers.find(c=>c.full_name==='Lucas Martin')!;
const usd=(v:number|null)=>v===null?'—':new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(v);
const percent=(v:number|null)=>v===null?'—':`${(v*100).toFixed(1)}%`;
export default function RetailAnalytics(){
 const t=useT(RETAIL_CONTENT),ui=useT(UI),l=useHref(),locale=useLocale();
 const [premierOnly,setPremierOnly]=useState(false);
 const customers=NORTHSTAR_REPORT.customers.filter(c=>!premierOnly||c.premier_a);
 const icons=[Database,FileText,Bot],outIcons=[MessageSquare,FileText,Monitor];
 return <SiteLayout className="retail-page">
  <Breadcrumb currentUrl={route} items={[{label:ui.nav.home,href:'/'},{label:ui.nav.solutions,noSchema:true},{label:t.eyebrow}]}/>
  <section className="container retail-hero">
   <div><span className="eyebrow">{t.eyebrow}</span><h1>{t.title}</h1><p className="lead">{t.lead}</p><div className="retail-actions"><a className="btn btn-primary btn-lg" href={studioCtaUrl(STUDIO_LOGIN_URL,'retail_hero',locale)}>{t.primary}<ArrowUpRight size={17}/></a><a href="#retail-example">{t.secondary}<ArrowRight size={16}/></a></div></div>
   <div className="retail-answer"><span className="eyebrow"><Store size={16}/>{t.example}</span><h2>{t.question}</h2><div className="retail-customer">{lucas.full_name}</div><dl>{[usd(lucas.margin),String(lucas.orders),percent(lucas.return_rate)].map((value,i)=><div key={i}><dt>{t.headers[i+1]}</dt><dd>{value}{i===2?<X aria-label={t.no} size={19}/>:<Check aria-label={t.yes} size={19}/>}</dd></div>)}</dl><p>{t.answer}</p></div>
  </section>
  <section id="retail-example" className="section retail-band"><div className="container"><span className="eyebrow">{t.rule}</span><h2>{t.tableTitle}</h2><p className="lead">{t.tableLead}</p><p className="retail-rule">{t.ruleText}</p><div className="retail-filters" role="group" aria-label={t.filterLabel}>{t.views.map((label,i)=><button key={label} type="button" aria-pressed={premierOnly===(i===1)} onClick={()=>setPremierOnly(i===1)}>{label}</button>)}</div><div className="retail-table"><table><caption>{t.example}</caption><thead><tr>{t.headers.map(label=><th key={label} scope="col">{label}</th>)}</tr></thead><tbody>{customers.map(c=><tr key={c.customer_id}><th scope="row">{c.full_name}</th><td>{usd(c.margin)}</td><td>{c.orders}</td><td>{percent(c.return_rate)}</td><td><span className={c.premier_a?'retail-status retail-status--yes':'retail-status'}>{c.premier_a?t.yes:t.no}</span></td></tr>)}</tbody></table></div><p className="retail-explanation">{t.explanation}</p><p className="retail-note">{t.demoNote}</p></div></section>
  <section className="section container"><h2>{t.workflowTitle}</h2><p className="lead">{t.workflowLead}</p><div className="retail-flow">{t.flow.map((step,i)=>{const Icon=icons[i];return <div className="retail-flow-step" key={step.title}><Icon size={30} aria-hidden/><h3>{step.title}</h3><p>{step.body}</p>{i<2&&<ArrowRight className="retail-flow-arrow" aria-hidden/>}</div>;})}</div><h2 className="retail-output-title">{t.outputsTitle}</h2><div className="retail-outputs">{t.outputs.map((item,i)=>{const Icon=outIcons[i];return <article key={item.title}><Icon size={35} aria-hidden/><h3>{item.title}</h3><p>{item.body}</p></article>;})}</div></section>
  <section className="section retail-band"><div className="container"><h2>{t.compareTitle}</h2><div className="retail-compare">{t.compare.map((item,i)=><article key={item.title}>{i===0?<Database size={30} aria-hidden/>:<img src="/brand-mark.svg" alt="Datus" width="30" height="30"/>}<h3>{item.title}</h3><ol className="retail-compare-nodes">{item.nodes.map((node,j)=><li key={node}><span>{node}</span>{j<2&&<ArrowRight size={18} aria-hidden/>}</li>)}</ol><p>{item.body}</p></article>)}</div><p className="retail-note">{t.compareNote}</p></div></section>
  <section className="section container"><h2>{t.resourcesTitle}</h2><div className="retail-resources">{t.resources.map(item=><a key={item.href} href={l(item.href)}>{item.title}<ArrowUpRight size={17}/></a>)}</div></section>
  <FAQ heading={t.faqTitle} items={t.faqs} currentUrl={route}/>
  <section className="section container retail-closing"><h2>{t.startTitle}</h2><p className="lead">{t.startLead}</p><a className="btn btn-primary btn-lg" href={studioCtaUrl(STUDIO_LOGIN_URL,'retail_closing',locale)}>{t.primary}<ArrowUpRight size={17}/></a></section>
 </SiteLayout>;
}
