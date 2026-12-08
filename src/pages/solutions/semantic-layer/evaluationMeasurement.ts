import { readCookieChoice } from '../../../cookie-consent/choice';
import { isWebsiteAnalyticsHost } from '../../../lib/analytics-host';
import { SOURCES, CONSUMERS, type EvaluationSettings } from './evaluationCopy';
/** A plan action is engagement, not a successful evaluation or a sales lead. */
export function recordEvaluationAction(action:'copy_plan'|'download_plan',settings:EvaluationSettings) {
 if(typeof window==='undefined'||!isWebsiteAnalyticsHost()||readCookieChoice()?.analytics!==true)return;
 if(!['copy_plan','download_plan'].includes(action)||!SOURCES.includes(settings.source)||!CONSUMERS.includes(settings.consumer)||!['team','roles'].includes(settings.access))return;
 if(!/^\/(?:zh\/)?solutions\/semantic-layer\/$/.test(location.pathname))return;
 const win=window as typeof window & {gtag?:(...args:unknown[])=>void;'ga-disable-G-EPVCH78EZP'?:boolean};
 if(win['ga-disable-G-EPVCH78EZP']||typeof win.gtag!=='function')return;
 try{win.gtag('event',action==='copy_plan'?'semantic_evaluation_copy':'semantic_evaluation_download',{action,source_type:settings.source,consumer_type:settings.consumer,access_scope:settings.access,locale:location.pathname.startsWith('/zh/')?'zh':'en',page_path:location.pathname,transport_type:'beacon'});}catch{/* Keep local plan actions available. */}
}
