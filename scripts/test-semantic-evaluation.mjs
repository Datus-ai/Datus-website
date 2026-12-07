import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import puppeteer from 'puppeteer';

const base=process.env.DATUS_PREVIEW_URL || 'http://127.0.0.1:4173';
const output='/tmp/datus-semantic-evaluation';
await mkdir(output,{recursive:true});
const browser=await puppeteer.launch({headless:true,...(process.env.PUPPETEER_EXECUTABLE_PATH ? {executablePath:process.env.PUPPETEER_EXECUTABLE_PATH}:{}),protocolTimeout:30000});
const results=[];
try {
 for(const locale of ['en','zh']) {
  const path=(locale==='zh'?'/zh':'')+'/solutions/semantic-layer/';
  const raw=await (await fetch(base+path)).text();
  assert(raw.includes(locale==='zh'?'用一个指标核对整条分析链路':'Test one metric across your stack'));
  assert(raw.includes(`https://datus.ai${path}`));
  const pdfPath=`/downloads/semantic-layer-evaluation-${locale}.pdf`;
  const response=await fetch(base+pdfPath);
  assert.equal(response.status,200);assert.match(response.headers.get('content-type'),/pdf/);
  const bytes=Buffer.from(await response.arrayBuffer());assert.equal(bytes.subarray(0,5).toString(),'%PDF-');assert(bytes.length<750_000);
  for(const width of [1440,768,375])for(const theme of ['light','dark']) {
   const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.setCacheEnabled(false);
   await page.setViewport({width,height:950});
   await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
   await page.evaluateOnNewDocument(theme=>{localStorage.setItem('datus-home-theme',theme);localStorage.setItem('datus_website_cookie_consent',JSON.stringify({necessary:true,analytics:false,version:'2026-10-15',savedAt:Date.now()}));},theme);
   await page.setRequestInterception(true);
   page.on('request',request=>request.url().startsWith(base)||request.url().startsWith('data:')||request.url().startsWith('blob:')?request.continue():request.abort());
   assert.equal((await page.goto(base+path,{waitUntil:'networkidle0'})).status(),200);
   assert.equal(await page.$eval('html',el=>el.lang),locale==='zh'?'zh-CN':'en-US');
   assert.equal(await page.$eval('html',el=>el.dataset.theme),theme);
   const worksheet='.selection-guide__worksheet';
   assert.equal(await page.$eval(`${worksheet} a[download]`,el=>el.getAttribute('href')),pdfPath);
   assert(await page.$eval(`${worksheet} a[download]`,el=>el.getBoundingClientRect().height>=44));
   assert.equal(await page.$eval(`${worksheet} a[download]`,el=>el.textContent.trim()),locale==='zh'?'下载空白评估表（PDF）':'Download the blank worksheet (PDF)');
   assert.equal(await page.$eval(`${worksheet} a[href*="book-a-demo"]`,el=>el.getAttribute('href')),(locale==='zh'?'/zh':'')+'/book-a-demo/');
   assert.equal(await page.$eval(`${worksheet} .selection-guide__converter`,el=>el.getAttribute('href')),(locale==='zh'?'/zh':'')+'/apache-ossie-converter/');
   await page.$eval('.selection-guide__sources summary',el=>el.click());
   assert(await page.$eval('.selection-guide__sources',el=>el.open));
   const sources=await page.$$eval('.selection-guide__sources a',as=>as.map(a=>a.href));
   assert(sources.includes('https://docs.cube.dev/docs/integrations/apache-ossie'));
   assert(sources.includes('https://docs.getdbt.com/docs/dbt-ai/about-mcp'));
   const table=await page.$eval('.selection-guide table',el=>el.textContent);
   assert(table.includes(locale==='zh'?'预览阶段':'in preview'));assert(table.includes('MCP'));
   const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);assert(!overflow,`${locale}/${width}/${theme}: page overflow`);
   const sectionOverflow=await page.$eval(worksheet,el=>[...el.querySelectorAll('a,p,h3,li')].some(c=>c.getBoundingClientRect().right>el.getBoundingClientRect().right+1));assert(!sectionOverflow);
   // The comparison has its own keyboard-scrollable region on small screens.
   await page.focus('.selection-guide__scroll');assert.equal(await page.$eval('.selection-guide__scroll',el=>el===document.activeElement),true);
   if(width===375){await page.keyboard.press('End');await page.$eval('.selection-guide__scroll',el=>el.scrollLeft=el.scrollWidth);assert(await page.$eval('.selection-guide__scroll',el=>el.scrollLeft>0));}
   if((locale==='en'&&width===1440&&theme==='light')||(locale==='zh'&&width===375&&theme==='dark'))await(await page.$('.selection-guide__scroll')).screenshot({path:`${output}/comparison-${locale}-${width}-${theme}.png`});
   await page.$eval('.selection-guide__sources summary',el=>el.click());
   await page.$eval(worksheet,el=>el.scrollIntoView({block:'center',behavior:'instant'}));
   await (await page.$(worksheet)).screenshot({path:`${output}/worksheet-${locale}-${width}-${theme}.png`});
   assert.deepEqual(errors,[]);results.push({locale,width,theme,pdfBytes:bytes.length,overflow,errors});
   await page.close();console.log('PASS',locale,width,theme);
  }
 }
 await writeFile(`${output}/browser-results.json`,JSON.stringify(results,null,2));
 console.log('PASS: 12 locale/viewport/theme combinations; SSR, downloads, localized CTAs, sources, keyboard access, and layout.');
}finally{await browser.close();}
