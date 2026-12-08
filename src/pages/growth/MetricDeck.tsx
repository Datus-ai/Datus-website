import { useEffect, useRef, useState } from 'react';
import { Package, Percent, ReceiptText, Shuffle, Footprints, CalendarDays, Activity } from 'lucide-react';
import { useT } from '../../i18n/LocaleContext';
import { GROWTH_UI } from '../../i18n/ui';
type Metric={name:string;value:string;unit:string;code:string;description:string;formula:string;icon?:string};
export default function MetricDeck({metrics,scope}:{metrics:Metric[];scope:string}){
 const t=useT(GROWTH_UI),[order,setOrder]=useState(()=>metrics.map((_,i)=>i)),[moving,setMoving]=useState(false);
 const deck=useRef<HTMLDivElement>(null),timer=useRef<ReturnType<typeof setTimeout>|null>(null),focusNext=useRef(false);
 useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current)},[]);
 useEffect(()=>{if(focusNext.current){deck.current?.querySelector<HTMLButtonElement>('[data-position="0"]')?.focus({preventScroll:true});focusNext.current=false}},[order]);
 function shuffle(){if(moving||metrics.length<2)return;focusNext.current=!!deck.current?.contains(document.activeElement);const finish=()=>{setOrder(current=>[...current.slice(1),current[0]]);setMoving(false);timer.current=null};if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){finish();return}setMoving(true);timer.current=setTimeout(finish,300)}
 const active=metrics[order[0]];
 return <div className="g-metrics-overview g-metric-deck"><p className="g-metric-scope">{scope}</p><div className="g-metric-deck-stage" ref={deck} onClick={shuffle}>{metrics.map((metric,index)=>{const position=order.indexOf(index),Icon=metric.icon==='distance'?Footprints:metric.icon==='sessions'?CalendarDays:metric.icon==='load'?Activity:[ReceiptText,Percent,Package][index%3];return <button key={metric.code} type="button" className="g-metric-card g-deck-card" data-position={position} data-moving={position===0&&moving} data-metric={metric.code} aria-hidden={position!==0} tabIndex={position===0?0:-1} aria-label={t.metricNext+': '+metric.name} aria-describedby="metric-deck-help" aria-description={metric.description}>
 <span className="g-metric-top"><span className="g-metric-icon"><Icon size={21}/></span><span className="g-deck-card-name">{metric.name}</span><span className="g-deck-card-index">0{index+1}</span></span>
 <span className="g-metric-value">{metric.value}<small>{metric.unit}</small></span><code className="g-metric-code">{metric.code}</code><code className="g-metric-formula">{metric.formula}</code>
 </button>})}</div><div className="g-metric-deck-help"><span id="metric-deck-help"><Shuffle size={14}/>{t.metricShuffleHint}</span><span aria-label={t.metricPosition}>{order[0]+1} / {metrics.length}</span></div><span className="g-deck-announcement" role="status" aria-live="polite" aria-atomic="true">{active.name}: {active.value} {active.unit}</span></div>
}
