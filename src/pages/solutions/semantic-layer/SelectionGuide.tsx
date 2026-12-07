import { useHref, useT } from '../../../i18n/LocaleContext';
import { Download, ArrowUpRight, Check } from 'lucide-react';
import { UI } from '../../../i18n/ui';
import { SELECTION_COPY } from './selectionCopy';
import './selection-guide.css';
export default function SelectionGuide(){
 const t=useT(SELECTION_COPY);
 const ui=useT(UI);
 const l=useHref();
 return <section id="choose-dosi" className="solution-band" aria-labelledby="choose-dosi-title"><div className="container solution-section selection-guide">
  <h2 id="choose-dosi-title">{t.title}</h2><p className="lead">{t.lead}</p>
  <p className="selection-guide__scope">{t.scope}</p>
  <div className="selection-guide__scroll" role="region" aria-label={t.caption} tabIndex={0}><table><caption>{t.caption}</caption><thead><tr><th scope="col">{t.caption}</th>{t.products.map(p=><th scope="col" key={p}>{p}</th>)}</tr></thead><tbody>{t.rows.map(([label,...cells])=><tr key={label}><th scope="row">{label}</th>{cells.map((cell,i)=><td key={i}>{cell}</td>)}</tr>)}</tbody></table></div>
  <details className="selection-guide__sources"><summary>{t.sourceLabel}</summary><ul>{t.sources.map(s=><li key={s.href}><a href={s.href}>{s.label}</a></li>)}</ul></details>
  <h3 className="selection-guide__evidence-title">{t.evidenceTitle}</h3><p className="lead">{t.evidenceLead}</p>
  <div className="solution-columns">{t.evidence.map((item,i)=><article key={item.href}><span className="eyebrow">0{i+1}</span><h3>{item.title}</h3><p>{item.body}</p><a className="solution-link" href={l(item.href)}>{item.label} ↗</a></article>)}</div>
  <p className="selection-guide__boundary">{t.boundary}</p>
  <aside className="selection-guide__worksheet" aria-labelledby="semantic-evaluation-title">
   <div><span className="eyebrow">{t.worksheet.eyebrow}</span><h3 id="semantic-evaluation-title">{t.worksheet.title}</h3><p>{t.worksheet.body}</p><ul>{t.worksheet.checks.map(check=><li key={check}><Check size={17} aria-hidden="true"/>{check}</li>)}</ul></div>
   <div className="selection-guide__worksheet-actions"><a className="btn btn-primary" href={t.worksheet.href} download><Download size={17} aria-hidden="true"/>{t.worksheet.download}</a><p>{t.worksheet.demo}</p><a className="solution-link" href={l('/book-a-demo/')}>{ui.common.bookDemo}<ArrowUpRight size={16} aria-hidden="true"/></a><a className="solution-link selection-guide__converter" href={l(t.worksheet.converterHref)}>{t.worksheet.converter}<ArrowUpRight size={15} aria-hidden="true"/></a></div>
  </aside>
 </div></section>;
}
