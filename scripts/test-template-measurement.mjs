import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve, extname } from 'node:path';
import { build } from 'esbuild';
import puppeteer from 'puppeteer';

const bundle = await build({stdin:{contents:'import { recordTemplateAction } from "./src/pages/growth/template-measurement"; window.record = recordTemplateAction;',resolveDir:process.cwd()},bundle:true,write:false,format:'iife'});
const browser = await puppeteer.launch({headless:true,executablePath:process.env.PUPPETEER_EXECUTABLE_PATH});
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2'};
try {
  // Exercise consent and host isolation with a fake receiver, never live GA.
  for(const host of ['datus.ai','www.datus.ai','localhost','preview.datus.ai','datus.ai.example.test']) {
    const context=await browser.createBrowserContext(),page=await context.newPage();
    await page.setRequestInterception(true);page.on('request',r=>r.respond({status:200,contentType:'text/html',body:'<html><body></body></html>'}));
    await page.goto('https://'+host+'/zh/templates/?private=secret');
    await page.addScriptTag({content:bundle.outputFiles[0].text});
    const calls=await page.evaluate(()=>{
      window.calls=[];window.gtag=(...args)=>window.calls.push(args);
      const consent=(analytics,extra={})=>localStorage.setItem('datus_website_cookie_consent',JSON.stringify({necessary:true,analytics,version:'2026-10-15',savedAt:Date.now(),...extra}));
      window.record('retail-dashboard','copy_prompt');
      consent(false);window.record('retail-dashboard','copy_prompt');
      consent(true,{version:'old'});window.record('retail-dashboard','copy_prompt');
      consent(true,{savedAt:0});window.record('retail-dashboard','copy_prompt');
      consent(true);window.record('private template','copy_prompt');window.record('retail-dashboard','private action');
      window['ga-disable-G-EPVCH78EZP']=true;window.record('retail-dashboard','copy_prompt');
      window['ga-disable-G-EPVCH78EZP']=false;
      for(const [id,action] of [['retail-dashboard','copy_prompt'],['retail-inventory-analysis','copy_cli'],['running-analytics-dashboard','open_project']])window.record(id,action);
      history.replaceState(null,'','/private/secret');window.record('retail-dashboard','copy_prompt');
      return window.calls;
    });
    assert.equal(calls.length,['datus.ai','www.datus.ai'].includes(host)?3:0,host);
    for(const call of calls)assert.deepEqual(Object.keys(call[2]).sort(),['action','locale','page_path','template_id','transport_type']);
    assert(!JSON.stringify(calls).includes('secret'));
    assert(calls.every(c=>c[0]==='event'&&c[1]==='template_action'&&c[2].locale==='zh'));
    await context.close();
  }
  // Serve the actual built components under a fake production URL; intercept every request.
  for(const prefix of ['', '/zh'])for(const slug of ['', 'retail-dashboard/', 'retail-inventory-analysis/', 'running-analytics-dashboard/']) {
    const context=await browser.createBrowserContext(),page=await context.newPage();const external=[];
    await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
    await page.setRequestInterception(true);
    page.on('request',async r=>{
      const url=new URL(r.url());
      if(url.hostname!=='datus.ai'){external.push(url.hostname);return r.abort();}
      let path=decodeURIComponent(url.pathname);if(path.endsWith('/'))path+='index.html';
      const file=resolve('dist','.'+path);if(!file.startsWith(resolve('dist')+'/'))return r.abort();
      try{return r.respond({status:200,contentType:mime[extname(file)]||'application/octet-stream',body:await readFile(file)});}catch{return r.respond({status:404,body:''});}
    });
    await page.evaluateOnNewDocument(()=>localStorage.setItem('datus_website_cookie_consent',JSON.stringify({necessary:true,analytics:false,version:'2026-10-15',savedAt:Date.now()})));
    await page.goto('https://datus.ai'+prefix+'/templates/'+slug+'?private=secret',{waitUntil:'load'});
    await page.waitForSelector('.g-copy');
    await page.evaluate(()=>{
      window.calls=[];window.gtag=(...args)=>window.calls.push(args);
      window['ga-disable-G-EPVCH78EZP']=false;
      localStorage.setItem('datus_website_cookie_consent',JSON.stringify({necessary:true,analytics:true,version:'2026-10-15',savedAt:Date.now()}));
      Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw new Error('denied')}}});
      document.querySelector('.g-copy').click();
    });
    await page.evaluate(()=>new Promise(requestAnimationFrame));
    assert.equal(await page.evaluate(()=>window.calls.filter(c=>c[1]==='template_action').length),0,'Denied clipboard is not usage');
    await page.evaluate(()=>{
      Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{}}});
      const run=document.querySelector('.g-template-runner .g-run');
      run.querySelector('.g-copy').click();run.querySelector('details .g-copy').click();
      const project=run.querySelector('.g-project-link');project.addEventListener('click',e=>e.preventDefault());project.click();
    });
    await page.waitForFunction(()=>window.calls.filter(c=>c[1]==='template_action').length===3);
    const calls=await page.evaluate(()=>window.calls.filter(c=>c[1]==='template_action'));
    assert.deepEqual(calls.map(c=>c[2].action).sort(),['copy_cli','copy_prompt','open_project']);
    assert(calls.every(c=>c[2].template_id===(slug.replace('/','')||'retail-dashboard')&&c[2].locale===(prefix?'zh':'en')));
    assert(!JSON.stringify(calls).includes('secret'));
    assert(!external.some(h=>/google-analytics/.test(h)),'No collection requests');
    await context.close();
  }
  console.log('PASS template engagement: production host allowlist, consent/expiry/revocation, parameter privacy, actual EN/ZH catalog/detail clipboard success/failure and project links. No live GA events.');
} finally {await browser.close();}
