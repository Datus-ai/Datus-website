import assert from 'node:assert/strict';
import {readFile,mkdtemp,writeFile,mkdir,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {pathToFileURL} from 'node:url';
import JSZip from 'jszip';
import puppeteer from 'puppeteer';
const base=process.env.DATUS_PREVIEW_URL||'http://127.0.0.1:4173';
const browser=await puppeteer.launch({headless:true});
const temp=await mkdtemp(join(tmpdir(),'datus-report-pack-'));
let passed=0;const snapshots=[];
async function pageAt(url,width=1440,theme='light'){
 const context=await browser.createBrowserContext(),page=await context.newPage();const errors=[],posts=[],ga=[];
 await page.setViewport({width,height:1000});await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
 await page.evaluateOnNewDocument(theme=>{try{localStorage.setItem('datus-home-theme',theme);localStorage.setItem('datus_website_cookie_consent',JSON.stringify({necessary:true,analytics:false,version:'2026-10-15',savedAt:Date.now()}));}catch{}},theme);
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/hydration|hydrating|Minified React error/.test(m.text()))errors.push(m.text());});
 await page.setRequestInterception(true);page.on('request',r=>{if(r.method()==='POST')posts.push(r.url());if(/googletagmanager|google-analytics/.test(r.url()))ga.push(r.url());return r.url().startsWith(base)||/^(file:|data:|blob:)/.test(r.url())?r.continue():r.abort();});
 await page.goto(url,{waitUntil:'load'});
 return {page,context,errors,posts,ga};
}
try{
 const blogIndex=await readFile('dist/blog/index.html','utf8');
 assert.equal((blogIndex.match(/href="\/solutions\/embedded-analytics\/"/g)||[]).length,2,'Blog navigation and footer both link the solution');
 assert.equal((blogIndex.match(/href="\/templates\/"/g)||[]).length,2,'Blog navigation and footer both link Resources templates');
 for(const route of ['/solutions/embedded-analytics/','/templates/','/templates/retail-dashboard/','/templates/retail-inventory-analysis/','/templates/running-analytics-dashboard/'])for(const zh of [false,true])for(const width of [1440,768,390])for(const theme of ['light','dark']){
  if(process.env.DATUS_TEMPLATE_SMOKE && !(route==='/solutions/embedded-analytics/'&&!zh&&width===1440&&theme==='light'))continue;
  const path=(zh?'/zh':'')+route;const t=await pageAt(base+path,width,theme),p=t.page;
  assert.equal(await p.$eval('html',e=>e.lang),zh?'zh-CN':'en-US');assert.equal(await p.$eval('link[rel=canonical]',e=>e.href),'https://datus.ai'+path);
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),path+' overflow');assert.equal(await p.$eval('html',e=>e.dataset.theme),theme);
  assert.equal((await fetch(base+path)).status,200);
  if(route==='/templates/'){
   const cards=await p.$$('.g-template-card');assert.equal(cards.length,3);
   const hrefs=await p.$$eval('.g-template-runner .g-project-link',es=>es.map(e=>e.href));
   assert.deepEqual(hrefs,['https://github.com/Datus-ai/lakeshore-retail-dosi-demo','https://github.com/Datus-ai/lakeshore-retail-dosi-demo','https://github.com/joannahe/AI-Runner-Tracker']);
   assert.equal(await p.$$eval('main a',es=>es.filter(e=>e.getAttribute('href')==='/templates/lakeshore-retail/').length),0);
   assert.equal(await p.$$eval('.g-run .g-prompt',es=>es.filter(e=>e.textContent.includes('DOSI')).length),3);
   await p.$eval('.g-run details',e=>e.open=true);
   assert((await p.$eval('.g-run details pre',e=>e.textContent)).includes('--db warehouse/lakeshore_retail.duckdb'));
  }
  if(route==='/solutions/embedded-analytics/'){
   assert.equal((await p.$$('.g-preview-tabs')).length,0);
   const host=await(await p.$('.g-embedded-preview iframe')).contentFrame();await host.waitForSelector('#store');
   const report=await(await host.$('#view')).contentFrame();await report.waitForSelector('#store-panel h3');
   await host.select('#store','Boston Market');await report.waitForFunction(()=>document.querySelector('#store-panel h3').textContent==='Boston Market');
  }
  if(route==='/templates/running-analytics-dashboard/'){
   assert((await p.$eval('.runner-project-kpis',e=>e.textContent)).includes('31.92'));
   const load=await p.$$('.runner-project-toolbar button');await load[1].evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await load[1].click();
   await p.waitForSelector('.runner-source-load');assert((await p.$eval('.runner-source-load img',e=>e.getAttribute('src'))).includes('overview-screenshot.png'));
  }
  if(route!='/templates/'&&route!='/templates/running-analytics-dashboard/'&&route!='/solutions/embedded-analytics/'){

   await p.$eval('iframe',e=>e.scrollIntoView({block:'center',behavior:'instant'}));
   const frame=await(await p.$('iframe')).contentFrame();await frame.waitForFunction(()=>document.querySelector('#store-panel,#screening table,#view'));
   await frame.waitForFunction(theme=>document.documentElement.dataset.theme===(theme==='dark'?'dark':undefined),{},theme);
   const buttons=await p.$$('.g-preview-tabs button');await buttons[1].evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await buttons[1].click();
   await p.waitForFunction(()=>document.querySelector('iframe').getAttribute('src').includes('report-summary.html'));
   await p.$eval('iframe',e=>e.scrollIntoView({block:'center',behavior:'instant'}));
   const report=await(await p.$('iframe')).contentFrame();try{await report.waitForSelector('#screening table');}catch(e){console.error('Report diagnostic',path,width,theme,report.url(),t.errors);throw e;}assert((await report.$eval('#screening',e=>e.textContent)).includes('Seattle'));
  }
  assert.deepEqual(t.errors,[]);assert.deepEqual(t.posts,[]);assert.deepEqual(t.ga,[]);
  if((width===1440&&!zh&&theme==='light')||(width===390&&zh&&theme==='dark'))await p.screenshot({path:join(temp,route.includes('embedded')?'embedded-'+width+'.png':route.includes('lakeshore')?'lakeshore-'+width+'.png':'catalog-'+width+'.png')});
  await t.context.close();passed++;console.log('PASS',path,width,theme);
 }
 // Test the host application's real store-to-frame interaction.
 const app=await pageAt(base+'/templates/lakeshore-retail/application.html?theme=dark');
 const f=await(await app.page.$('#view')).contentFrame();await f.waitForSelector('#store-panel h3');
 const names=await app.page.$$eval('#store option',es=>es.map(e=>e.value));assert(names.length>1);const other=names.find(n=>n!=='Seattle Market');
 await app.page.select('#store',other);await f.waitForFunction(n=>document.querySelector('#store-panel h3').textContent===n,{},other);
 assert.deepEqual(app.errors,[]);assert.deepEqual(app.posts,[]);assert.deepEqual(app.ga,[]);await app.context.close();
 // The downloadable zip must actually run offline, with no external dependency.
 const response=await fetch(base+'/templates/lakeshore-retail/lakeshore-retail-templates.zip');assert.equal(response.status,200);
 const zip=await JSZip.loadAsync(await response.arrayBuffer());
 for(const [name,file] of Object.entries(zip.files)){
  assert(name.startsWith('lakeshore-retail/')&&!name.includes('..'));if(file.dir)continue;
  const dest=join(temp,name);await mkdir(join(dest,'..'),{recursive:true});const bytes=await file.async('nodebuffer');await writeFile(dest,bytes);
  if(/\.(json|js|yaml|html|md|css)$/.test(name)){const text=bytes.toString();assert(!/\/Users\/|joanna_he|52\.23\.192\.174|9030/.test(text),name+' private details');}
 }
 const data=JSON.parse(await readFile(join(temp,'lakeshore-retail/data.json'),'utf8'));
 const expected=data.results.sales_totals.rows[0].net_sales.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
 for(const name of ['dashboard.html','report.html']){
  const t=await pageAt(pathToFileURL(join(temp,'lakeshore-retail',name)).href);
  await t.page.waitForSelector(name==='dashboard.html'?'#dashboard .kpi':'#screening table');
  if(name==='dashboard.html')assert((await t.page.$eval('#dashboard',e=>e.textContent)).includes(expected));
  assert.deepEqual(t.errors,[]);assert.deepEqual(t.posts,[]);assert.deepEqual(t.ga,[]);await t.context.close();
 }
 // Retain QA screenshots locally, outside the public website bundle.
 await mkdir('/tmp/datus-growth-template-qa',{recursive:true});
 for(const file of await (await import('node:fs/promises')).readdir(temp))if(file.endsWith('.png'))await writeFile('/tmp/datus-growth-template-qa/'+file,await readFile(join(temp,file)));
 console.log(`PASS ${passed} localized viewport/theme cases, embedded store selection, and offline downloadable dashboard/report. No live GA events or submissions.`);
}finally{await browser.close();await rm(temp,{recursive:true,force:true});}
