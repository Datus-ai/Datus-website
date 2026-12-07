import { useState } from 'react';
import { ArrowRight, ArrowUpRight, Check, FileCode2 } from 'lucide-react';
import { useHref, useT } from '../../../i18n/LocaleContext';
import { CodeBlock } from '../../../components/catalog';
import { BIGQUERY_PROOF } from './bigquery-proof-copy';
import model from './bigquery-example/model.yaml?raw';
import regionSql from './bigquery-example/region.sql?raw';
import monthSql from './bigquery-example/month.sql?raw';
import './bigquery-proof.css';

export default function BigQueryProof(){
 const t=useT(BIGQUERY_PROOF),l=useHref();
 const [group,setGroup]=useState<'region'|'month'>('region');
 return <section className="sf-section container bq-proof" id="example" aria-labelledby="bq-proof-title">
  <div className="sf-heading"><span className="eyebrow">{t.eyebrow}</span><h2 id="bq-proof-title">{t.heading}</h2><p className="lead">{t.lead}</p></div>
  <div className="bq-proof__grid">
   <div className="bq-proof__model"><FileCode2 size={28} strokeWidth={1.5} aria-hidden="true"/><h3>{t.modelTitle}</h3><code className="bq-proof__metric">net_order_revenue</code><span className="bq-proof__label">{t.sourceLabel}</span><code className="bq-proof__source">{t.source}</code><h4>{t.ruleTitle}</h4><ul>{t.rules.map(rule=><li key={rule}><Check size={17} aria-hidden="true"/>{rule}</li>)}</ul><details><summary>{t.modelDetails}</summary><CodeBlock code={model} filename="model.yaml" lang="YAML" themeAware/></details></div>
   <div className="bq-proof__query"><div className="bq-proof__question"><span className="bq-proof__label">{t.requestTitle}</span><div className="bq-proof__controls" role="group" aria-label={t.requestTitle}><button type="button" aria-pressed={group==='region'} onClick={()=>setGroup('region')}>{t.region}</button><button type="button" aria-pressed={group==='month'} onClick={()=>setGroup('month')}>{t.month}</button></div><p id="bq-proof-request" aria-live="polite">{t.requests[group]}</p></div><div className="bq-proof__sql-heading"><ArrowRight size={17} aria-hidden="true"/><h3>{t.sqlTitle}</h3></div><CodeBlock code={group==='region'?regionSql:monthSql} filename={group==='region'?'region.sql':'month.sql'} lang="GoogleSQL" themeAware/></div>
  </div>
  <div className="bq-proof__links"><a className="sf-text-link" href="https://dosi.datus.ai/connectors/bigquery/">{t.docs}<ArrowUpRight size={16} aria-hidden="true"/></a><a className="btn btn-primary" href={l('/book-a-demo/')}>{t.demo}<ArrowUpRight size={16} aria-hidden="true"/></a></div>
 </section>;
}
