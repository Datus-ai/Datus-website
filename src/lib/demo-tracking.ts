import { readCookieChoice } from '../cookie-consent/choice';
import type { Locale } from '../i18n/config';
/** Receiver acknowledgement, not a scheduled meeting or a completed sale. */
export function trackDemoRequest(locale:Locale){
 if(readCookieChoice()?.analytics!==true)return;
 const win=window as typeof window & {gtag?:(...args:unknown[])=>void;'ga-disable-G-EPVCH78EZP'?:boolean};
 if(win['ga-disable-G-EPVCH78EZP']||typeof win.gtag!=='function')return;
 win.gtag('event','generate_lead',{method:'website_demo_form',page_path:locale==='zh'?'/zh/book-a-demo/':'/book-a-demo/',locale,transport_type:'beacon'});
}
