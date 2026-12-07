import { build } from 'esbuild';
import puppeteer from 'puppeteer';
import assert from 'node:assert/strict';
const bundle = await build({stdin:{contents:'import { setupCtaMeasurement } from "./src/lib/cta-measurement"; setupCtaMeasurement();',resolveDir:process.cwd()},bundle:true,write:false,format:'iife'});
const browser=await puppeteer.launch({headless:true,args:['--disable-gpu']});
try {
 const page=await browser.newPage();
 await page.setRequestInterception(true);
 page.on('request',r=>r.respond({status:200,contentType:'text/html',body:'<html><body></body></html>'}));
 await page.goto('https://datus.ai/zh/solutions/ai-bi/?private=value');
 await page.evaluate(()=>{window.calls=[];window.gtag=(...x)=>window.calls.push(x);});
 await page.addScriptTag({content:bundle.outputFiles[0].text});
 await page.evaluate(()=>document.addEventListener('click',event=>event.preventDefault()));
 const run=await page.evaluate(()=>{
  const key='datus_website_cookie_consent';
  const consent=(analytics,extra={})=>localStorage.setItem(key,JSON.stringify({necessary:true,analytics,version:'2026-10-15',savedAt:Date.now(),...extra}));
  function click(href,where='main',prevent=false){const host=document.createElement(where);host.innerHTML=`<a href="${href}" target="_blank"><span>Private text</span></a>`;document.body.append(host); const a=host.querySelector('a');if(prevent)a.addEventListener('click',e=>e.preventDefault());host.querySelector('span').dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));host.remove();}
  click('https://studio.datus.ai/');
  consent(false);click('https://studio.datus.ai/');
  consent(true,{savedAt:0});click('https://studio.datus.ai/');
  consent(true,{version:'old'});click('https://studio.datus.ai/');
  const before=window.calls.length;
  consent(true);
  click('https://studio.datus.ai/?token=secret','nav');
  click('https://github.com/Datus-ai/Datus-agent?secret=value','footer');
  click('mailto:contact@datus.ai?subject=private');
  click('/zh/book-a-demo/?private=secret');
  click('https://github.com/unrelated/project');
  click('https://studio.datus.ai.evil.test/');
  click('https://studio.datus.ai/','main',true);
  window['ga-disable-G-EPVCH78EZP']=true;click('https://studio.datus.ai/');
  window['ga-disable-G-EPVCH78EZP']=false;consent(false);click('https://studio.datus.ai/');
  return {before,calls:window.calls};
 });
 assert.equal(run.before,0);
 assert.equal(run.calls.length,4);
 assert.deepEqual(run.calls.map(c=>c[2].destination),['studio','github','contact','demo']);
 assert.deepEqual(run.calls.map(c=>c[2].placement),['navigation','footer','body','body']);
 assert(run.calls.every(c=>c[0]==='event'&&c[1]==='website_cta_click'&&c[2].locale==='zh'&&c[2].page_path==='/zh/solutions/ai-bi/'));
 assert(!JSON.stringify(run.calls).includes('secret'));
 console.log('PASS: consent states, expiry/version, revocation, nested/dynamic links, destination allowlist, placement, locale, cancelled clicks and parameter redaction.');
}finally{await browser.close();}
