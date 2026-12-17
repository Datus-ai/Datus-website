import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import puppeteer from 'puppeteer';
const base=process.env.DATUS_PREVIEW_URL||'http://127.0.0.1:4173';
assert(/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(base),'Use a local preview.');
const output='/tmp/datus-semantic-evaluation',temp=await mkdtemp(join(tmpdir(),'evaluation-plan-'));
await mkdir(output,{recursive:true});
const compiled=join(temp,'plan.mjs');
await build({entryPoints:['src/pages/solutions/semantic-layer/evaluationPlan.ts'],bundle:true,platform:'node',format:'esm',outfile:compiled});
const {evaluationPlan,evaluationMarkdown}=await import(pathToFileURL(compiled).href);
let variants=0;
for(const locale of ['en','zh'])for(const source of ['snowflake','bigquery','databricks','duckdb','postgresql','other'])for(const consumer of ['agent','bi','both'])for(const access of ['team','roles']){
 const settings={source,consumer,access,metric:'Revenue <script>secret</script>'},rows=evaluationPlan(settings,locale),markdown=evaluationMarkdown(settings,locale);
 assert(markdown.endsWith('https://datus.ai'+(locale==='zh'?'/zh':'')+'/solutions/semantic-layer/\n'));assert.equal(rows.length,5);assert(rows.every(r=>r.title&&r.body&&!r.body.includes('{')));
 assert(!markdown.includes('<script>'));assert(markdown.includes('secret'));
 assert(markdown.includes(locale==='zh'?'尚未连接数据或执行测试':'no connection or execution test'));
 assert(rows[1].title.includes(source==='other'?(locale==='zh'?'执行路径':'execution path'):(locale==='zh'?'数据源查询':'source query')));
 assert(rows[3].title.includes(access==='roles'?(locale==='zh'?'允许与拒绝':'allowed and denied'):(locale==='zh'?'允许的':'permitted')));
 assert.equal((markdown.match(locale==='zh'?/实际结果：/g:/Actual result:/g)||[]).length,5);variants++;
}
const measurement=await build({stdin:{contents:'import {recordEvaluationAction} from "./src/pages/solutions/semantic-layer/evaluationMeasurement"; window.record=recordEvaluationAction;',resolveDir:process.cwd()},bundle:true,write:false,format:'iife'});
const browser=await puppeteer.launch({headless:true,executablePath:process.env.PUPPETEER_EXECUTABLE_PATH});
let cases=0;
async function bounds(page){const result=await page.evaluate(()=>({budget:innerHeight-document.querySelector('.site-nav').getBoundingClientRect().height-24,sections:['choose-dosi','verify-execution','semantic-evaluation'].map(id=>({id,height:document.getElementById(id).getBoundingClientRect().height}))}));for(const s of result.sections)assert(s.height<=result.budget+2,JSON.stringify(result));}
try{
 for(const host of ['datus.ai','www.datus.ai','localhost','preview.datus.ai','datus.ai.example.test']){
  const context=await browser.createBrowserContext(),page=await context.newPage();
  await page.setRequestInterception(true);page.on('request',r=>r.respond({status:200,contentType:'text/html',body:'<html><body></body></html>'}));
  await page.goto('https://'+host+'/zh/solutions/semantic-layer/?private=secret');await page.addScriptTag({content:measurement.outputFiles[0].text});
  const calls=await page.evaluate(()=>{window.calls=[];window.gtag=(...args)=>window.calls.push(args);const settings={source:'snowflake',consumer:'both',access:'roles',metric:'SENSITIVE_METRIC_NAME'};const consent=(analytics,extra={})=>localStorage.setItem('datus_website_cookie_consent',JSON.stringify({necessary:true,analytics,version:'2026-10-15',savedAt:Date.now(),...extra}));
   window.record('copy_plan',settings);consent(false);window.record('copy_plan',settings);consent(true,{savedAt:0});window.record('copy_plan',settings);consent(true,{version:'old'});window.record('copy_plan',settings);consent(true);window.record('unknown',settings);window.record('copy_plan',{...settings,source:'secret'});window.record('copy_plan',{...settings,consumer:'secret'});window.record('copy_plan',{...settings,access:'secret'});window['ga-disable-G-EPVCH78EZP']=true;window.record('copy_plan',settings);window['ga-disable-G-EPVCH78EZP']=false;window.record('copy_plan',settings);window.record('download_plan',settings);history.replaceState(null,'','/private/secret');window.record('copy_plan',settings);return window.calls;});
  assert.equal(calls.length,['datus.ai','www.datus.ai'].includes(host)?2:0);assert(!JSON.stringify(calls).includes('secret'));assert(!JSON.stringify(calls).includes('SENSITIVE_METRIC_NAME'));assert(calls.every(c=>['semantic_evaluation_copy','semantic_evaluation_download'].includes(c[1])&&c[2].locale==='zh'));await context.close();
 }
 for(const locale of ['en','zh']){
  const path=(locale==='zh'?'/zh':'')+'/solutions/semantic-layer/',raw=await(await fetch(base+path)).text();
  assert(raw.includes(locale==='zh'?'为你的技术栈准备一份验证计划':'Build a test plan for your own stack'));assert(raw.includes('selection-panel-3'));assert(raw.includes('https://datus.ai'+path));
  const pdfPath=`/downloads/semantic-layer-evaluation-${locale}.pdf`,response=await fetch(base+pdfPath),bytes=Buffer.from(await response.arrayBuffer());assert.equal(response.status,200);assert.equal(bytes.subarray(0,5).toString(),'%PDF-');
  for(const [width,height] of [[1366,768],[1440,900],[768,950],[390,844]])for(const theme of ['light','dark']){
   const context=await browser.createBrowserContext(),page=await context.newPage(),errors=[],posts=[],external=[];
   await page.setViewport({width,height});await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);await page.setCacheEnabled(false);
   await page.evaluateOnNewDocument(theme=>{localStorage.setItem('datus-home-theme',theme);localStorage.setItem('datus_website_cookie_consent',JSON.stringify({necessary:true,analytics:false,version:'2026-10-15',savedAt:Date.now()}));window.measurements=[];window.gtag=(...args)=>window.measurements.push(args);},theme);
   page.on('pageerror',e=>errors.push(e.message));await page.setRequestInterception(true);page.on('request',r=>{if(r.method()==='POST')posts.push(r.url());if(!r.url().startsWith(base)&&!r.url().startsWith('data:')&&!r.url().startsWith('blob:')){external.push(r.url());return r.abort()}return r.continue()});
   assert.equal((await page.goto(base+path,{waitUntil:'load'})).status(),200);await page.evaluate(async()=>document.fonts.ready);assert.equal(await page.$eval('html',e=>e.dataset.theme),theme);assert.equal(await page.$eval('html',e=>e.lang),locale==='zh'?'zh-CN':'en-US');assert((await page.$eval('#semantic-evaluation-title',e=>e.textContent)).includes(locale==='zh'?'验证计划':'test plan'));
   assert.equal(await page.$eval('.evaluation-planner a[download]',e=>e.getAttribute('href')),pdfPath);assert.equal(await page.$eval('.evaluation-planner a[href*="book-a-demo"]',e=>e.getAttribute('href')),(locale==='zh'?'/zh':'')+'/book-a-demo/');
   assert.equal(await page.$eval('.evaluation-planner a[href*="apache-ossie-converter"]',e=>e.getAttribute('href')),(locale==='zh'?'/zh':'')+'/apache-ossie-converter/');
   for(const [i,tab] of (await page.$$('.selection-guide__tabs [role=tab]')).entries()){await tab.evaluate(e=>e.click());assert.equal(await page.$eval('.selection-guide [role=tabpanel]:not([hidden])',e=>e.id),'selection-panel-'+i);if(width>=1200)await bounds(page);}
   await page.focus('#selection-tab-3');await page.keyboard.press('ArrowRight');assert.equal(await page.evaluate(()=>document.activeElement.id),'selection-tab-0');await page.keyboard.press('End');assert.equal(await page.evaluate(()=>document.activeElement.id),'selection-tab-3');
   await page.$eval('.selection-guide__sources summary',e=>e.click());assert(await page.$eval('.selection-guide__sources',e=>e.open));await page.$eval('.selection-guide__sources summary',e=>e.click());
   await page.select('#evaluation-source','other');await page.select('#evaluation-consumer','agent');await page.$eval('input[name="evaluation-access"][value="team"]',e=>e.click());
   await page.$eval('#evaluation-metric',e=>{const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;set.call(e,'W'.repeat(60));e.dispatchEvent(new Event('input',{bubbles:true}));});
   assert(await page.$eval('.evaluation-planner__result',e=>e.textContent.includes('W'.repeat(60))));if(width>=1200)await bounds(page);
   await page.evaluate(()=>{window.copied='';Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.copied=text}}});const real=URL.createObjectURL;URL.createObjectURL=blob=>{window.planBlob=blob;return real(blob)};const native=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){if(this.download){window.downloadName=this.download;return}return native.call(this)};});
   await page.$eval('.evaluation-planner__actions button:first-child',e=>e.click());await page.waitForFunction(()=>window.copied.length>0);assert((await page.evaluate(()=>window.copied)).includes('W'.repeat(60)));if(width>=1200)await bounds(page);
   await page.$eval('.evaluation-planner__actions button:nth-child(2)',e=>e.click());assert.equal(await page.evaluate(()=>window.downloadName),'datus-semantic-evaluation.md');assert.equal(await page.evaluate(()=>window.planBlob.text()),await page.evaluate(()=>window.copied));
   await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw new Error('denied')}}}));await page.$eval('.evaluation-planner__actions button:first-child',e=>e.click());await page.waitForFunction(()=>document.querySelector('.evaluation-planner__actions [role=status]').textContent.includes(document.documentElement.lang==='zh-CN'?'下载':'Download'));if(width>=1200)await bounds(page);
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`${locale}/${width}: horizontal overflow`);assert.deepEqual(errors,[]);assert.deepEqual(posts,[]);assert(!external.some(u=>/google-analytics|googletagmanager/.test(u)));assert.equal(await page.evaluate(()=>window.measurements.filter(x=>['semantic_evaluation_copy','semantic_evaluation_download'].includes(x[1])).length),0,'Local previews never measure evaluation actions');
   if(width===1366||width===390)await(await page.$('#semantic-evaluation')).screenshot({path:`${output}/planner-${locale}-${width}-${theme}.png`});await context.close();cases++;console.log('PASS',locale,width,height,theme);
  }
 }
 console.log(`PASS ${variants} plan variants, ${cases} localized device/theme cases, production host/consent/privacy guards, clipboard success/failure, download parity, keyboard tabs, SSR, PDF and localized links. No live events or form submissions.`);
}finally{await browser.close();await rm(temp,{recursive:true,force:true});}
