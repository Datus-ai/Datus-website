import { useRef, useState, type KeyboardEvent } from 'react';
import { ArrowDown, ClipboardCheck, Code2, Database } from 'lucide-react';
import { useHref, useT } from '../../../i18n/LocaleContext';
import { SELECTION_COPY } from './selectionCopy';
import { EVALUATION_COPY } from './evaluationCopy';
import EvaluationPlanner from './EvaluationPlanner';
import './selection-guide.css';
const GROUPS=[[0,1],[2,4],[3,5],[6]];
export default function SelectionGuide(){
 const t=useT(SELECTION_COPY),p=useT(EVALUATION_COPY),l=useHref(),[selected,setSelected]=useState(0),tabs=useRef<(HTMLButtonElement|null)[]>([]);
 function key(event:KeyboardEvent,index:number){let next=index;if(event.key==='ArrowRight')next=(index+1)%GROUPS.length;else if(event.key==='ArrowLeft')next=(index+GROUPS.length-1)%GROUPS.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=GROUPS.length-1;else return;event.preventDefault();setSelected(next);tabs.current[next]?.focus();}
 return <><section id="choose-dosi" className="solution-band" aria-labelledby="choose-dosi-title"><div className="container solution-section selection-guide">
  <h2 id="choose-dosi-title">{t.title}</h2><p className="lead">{t.lead}</p><p className="selection-guide__scope">{t.scope}</p>
  <div className="selection-guide__tabs" role="tablist" aria-label={p.groupLabel}>{p.groups.map((label,i)=><button key={label} id={'selection-tab-'+i} ref={e=>{tabs.current[i]=e}} type="button" role="tab" aria-selected={selected===i} tabIndex={selected===i?0:-1} aria-controls={'selection-panel-'+i} onClick={()=>setSelected(i)} onKeyDown={e=>key(e,i)}>{label}</button>)}</div>
  {GROUPS.map((rows,i)=><div key={i} id={'selection-panel-'+i} role="tabpanel" aria-labelledby={'selection-tab-'+i} hidden={selected!==i}><div className="selection-guide__scroll" role="region" aria-label={t.caption} tabIndex={0}><table><caption>{t.caption}</caption><thead><tr><th scope="col">{t.caption}</th>{t.products.map(product=><th scope="col" key={product}>{product}</th>)}</tr></thead><tbody>{rows.map(index=>{const [label,...cells]=t.rows[index];return <tr key={label}><th scope="row">{label}</th>{cells.map((cell,j)=><td key={j}>{cell}</td>)}</tr>})}</tbody></table></div></div>)}
  <div className="selection-guide__bottom"><details className="selection-guide__sources"><summary>{t.sourceLabel}</summary><ul>{t.sources.map(s=><li key={s.href}><a href={s.href}>{s.label}</a></li>)}</ul></details><a className="solution-link" href="#semantic-evaluation">{p.planLink}<ArrowDown size={15}/></a></div>
 </div></section><section id="verify-execution" className="container solution-section selection-evidence" aria-labelledby="semantic-evidence-title"><h2 id="semantic-evidence-title">{t.evidenceTitle}</h2><p className="lead">{t.evidenceLead}</p><div className="solution-columns">{t.evidence.map((item,i)=>{const Icon=[ClipboardCheck,Code2,Database][i];return <article key={item.href}><Icon size={29}/><h3>{item.title}</h3><p>{item.body}</p><a className="solution-link" href={l(item.href)}>{item.label} ↗</a></article>})}</div><p className="selection-guide__boundary">{t.boundary}</p></section><EvaluationPlanner/></>;
}
