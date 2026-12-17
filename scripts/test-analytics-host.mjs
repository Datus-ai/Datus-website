import { build } from 'esbuild';
import puppeteer from 'puppeteer';
import assert from 'node:assert/strict';
const bundle = await build({stdin:{contents:`
 import './src/cookie-consent/main';
 import { trackLeadEvent, trackLeadRequest } from './src/lib/demo-tracking';
 window.testLead = () => {
   trackLeadEvent('lead_form_start','en','website_demo_form');
   trackLeadEvent('lead_form_submit','en','website_demo_form');
   trackLeadEvent('lead_form_error','en','website_demo_form');
   trackLeadRequest('en','website_demo_form');
 };
 document.addEventListener('click', event => event.preventDefault());
`,resolveDir:process.cwd()},bundle:true,write:false,format:'iife'});
const browser=await puppeteer.launch({headless:true});
try {
 const cases=[
  ['https://datus.ai',true],['https://www.datus.ai',true],
  ['http://localhost:4173',false],['http://127.0.0.1:4265',false],
  ['http://[::1]:4265',false],['http://192.168.4.126:8888',false],
  ['http://10.2.3.4:8080',false],['https://preview.datus.ai',false],
  ['https://docs.datus.ai',false],['https://datus.ai.evil.test',false],
 ];
 for(const [origin,allowed] of cases){
  const context=await browser.createBrowserContext();const page=await context.newPage();const ga=[];
  await page.setRequestInterception(true);
  page.on('request',r=>{
   if(/googletagmanager|google-analytics/.test(r.url())){ga.push(r.url());return r.respond({status:200,contentType:'application/javascript',body:'void 0;'});}
   return r.respond({status:200,contentType:'text/html',body:'<!doctype html><html><body><main><a href="https://studio.datus.ai/">Studio</a></main></body></html>'});
  });
  await page.goto(origin+'/book-a-demo/?email=private@example.com');
  await page.evaluate(()=>{window.calls=[];window.gtag=(...args)=>window.calls.push(args);localStorage.setItem('datus_website_cookie_consent',JSON.stringify({necessary:true,analytics:true,version:'2026-10-15',savedAt:Date.now()}));});
  await page.addScriptTag({content:bundle.outputFiles[0].text});
  await page.evaluate(()=>{window.testLead();document.querySelector('main a').dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));});
  const calls=await page.evaluate(()=>window.calls);const events=calls.filter(x=>x[0]==='event');
  assert.equal(ga.length,allowed?1:0,origin+' GA loader');
  assert.equal(calls.filter(x=>x[0]==='config').length,allowed?1:0,origin+' page config');
  assert.deepEqual(events.map(x=>x[1]),allowed?['page_view','lead_form_start','lead_form_submit','lead_form_error','generate_lead','website_cta_click']:[],origin+' events');
  assert(!JSON.stringify(calls).includes('private@example.com'));
  assert(await page.$('.cookie-ui__banner'),origin+' consent UI remains present');
  if(allowed){
   const before=await page.evaluate(()=>window.calls.filter(x=>x[0]==='event').length);
   await page.evaluate(()=>{const saved=window.gtag;window.gtag=()=>{throw new Error('SDK unavailable');};window.testLead();window.gtag=saved;});
   assert.equal(await page.evaluate(()=>window.calls.filter(x=>x[0]==='event').length),before,'Unavailable SDK does not break the form path');
   await page.evaluate(()=>localStorage.setItem('datus_website_cookie_consent',JSON.stringify({necessary:true,analytics:false,version:'2026-10-15',savedAt:Date.now()})));
   const count=events.length;await page.evaluate(()=>window.testLead());
   assert.equal((await page.evaluate(()=>window.calls.filter(x=>x[0]==='event'))).length,count,'Refusal blocks all lead stages');
  }
  await context.close();console.log('PASS measurement host',origin,allowed?'public':'excluded');
 }
}finally{await browser.close();}
