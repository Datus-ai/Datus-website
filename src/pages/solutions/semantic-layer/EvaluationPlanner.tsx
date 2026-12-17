import { useState } from 'react';
import { Copy, Check, Download, ArrowUpRight, ClipboardList } from 'lucide-react';
import { useHref, useLocale, useT } from '../../../i18n/LocaleContext';
import { EVALUATION_COPY, SOURCES, CONSUMERS, type EvaluationSettings } from './evaluationCopy';
import { SELECTION_COPY } from './selectionCopy';
import { evaluationPlan, evaluationMarkdown } from './evaluationPlan';
import { recordEvaluationAction } from './evaluationMeasurement';
import './evaluation-planner.css';
export default function EvaluationPlanner(){
 const t=useT(EVALUATION_COPY),w=useT(SELECTION_COPY).worksheet,locale=useLocale(),l=useHref();
 const [settings,setSettings]=useState<EvaluationSettings>({source:'snowflake',consumer:'both',access:'roles',metric:''});
 const [status,setStatus]=useState('');
 const rows=evaluationPlan(settings,locale);
 function update(next:Partial<EvaluationSettings>){setSettings(s=>({...s,...next}));setStatus('');}
 async function copy(){try{await navigator.clipboard.writeText(evaluationMarkdown(settings,locale));recordEvaluationAction('copy_plan',settings);setStatus(t.copied);}catch{setStatus(t.copyError);}}
 function download(){const url=URL.createObjectURL(new Blob([evaluationMarkdown(settings,locale)],{type:'text/markdown;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='datus-semantic-evaluation.md';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);recordEvaluationAction('download_plan',settings);setStatus(t.downloaded);}
 return <section id="semantic-evaluation" className="solution-band" aria-labelledby="semantic-evaluation-title"><div className="container solution-section evaluation-planner">
  <div className="evaluation-planner__heading"><h2 id="semantic-evaluation-title">{t.title}</h2><p className="lead">{t.lead}</p></div>
  <div className="evaluation-planner__grid">
   <fieldset className="evaluation-planner__controls"><legend>{t.controls}</legend><div className="evaluation-planner__choices">
    <label htmlFor="evaluation-source">{t.source}<select id="evaluation-source" value={settings.source} onChange={e=>update({source:e.target.value as EvaluationSettings['source']})}>{SOURCES.map(value=><option key={value} value={value}>{t.sourceLabels[value]}</option>)}</select></label>
    <label htmlFor="evaluation-consumer">{t.consumer}<select id="evaluation-consumer" value={settings.consumer} onChange={e=>update({consumer:e.target.value as EvaluationSettings['consumer']})}>{CONSUMERS.map(value=><option key={value} value={value}>{t.consumerLabels[value]}</option>)}</select></label>
   </div><label className="evaluation-planner__metric" htmlFor="evaluation-metric">{t.metric}<input id="evaluation-metric" value={settings.metric} placeholder={t.defaultMetric} maxLength={60} autoComplete="off" aria-describedby="evaluation-metric-hint" onChange={e=>update({metric:e.target.value})}/></label><p id="evaluation-metric-hint" className="evaluation-planner__hint">{t.metricHint}</p>
   <fieldset className="evaluation-planner__access"><legend>{t.access}</legend>{(['team','roles'] as const).map(value=><label key={value}><input type="radio" name="evaluation-access" value={value} checked={settings.access===value} onChange={()=>update({access:value})}/><span>{t[value]}</span></label>)}</fieldset>
   <p className="evaluation-planner__privacy">{t.privacy}</p><a className="solution-link" href={w.href} download>{t.blank}<Download size={14}/></a>
   </fieldset>
   <div className="evaluation-planner__result" role="region" aria-labelledby="evaluation-result-title"><div className="evaluation-planner__result-head"><h3 id="evaluation-result-title"><ClipboardList size={19}/>{t.planTitle}</h3><span>{t.planState}</span></div><ol>{rows.map((row,i)=><li key={i}><span className="evaluation-planner__number">0{i+1}</span><div><h4>{row.title}</h4><p>{row.body}</p></div></li>)}</ol><p className="evaluation-planner__evidence">{t.evidence}</p><div className="evaluation-planner__actions"><button className="btn btn-primary" type="button" onClick={copy}>{status===t.copied?<Check size={16}/>:<Copy size={16}/>} {t.copy}</button><button className="btn btn-ghost" type="button" onClick={download}><Download size={16}/>{t.download}</button><span role="status" aria-live="polite">{status}</span></div></div>
  </div><div className="evaluation-planner__next"><a className="solution-link" href={l('/book-a-demo/')}>{t.demo}<ArrowUpRight size={15}/></a><a className="solution-link" href={l('/apache-ossie-converter/')}>{t.converter}<ArrowUpRight size={15}/></a></div>
 </div></section>;
}
