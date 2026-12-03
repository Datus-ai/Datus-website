import puppeteer from 'puppeteer';
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
const base=process.env.DATUS_PREVIEW_URL || 'http://127.0.0.1:4173';
const b=await puppeteer.launch({...(process.env.PUPPETEER_EXECUTABLE_PATH ? {executablePath:process.env.PUPPETEER_EXECUTABLE_PATH} : {}),headless:true,protocolTimeout:20000,args:[]});
const results=[];mkdirSync('/tmp/datus-retail-qa',{recursive:true});
try{const p=await b.newPage();await p.setCacheEnabled(false);await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);const click=selector=>p.$eval(selector,e=>e.click());const errors=[];p.on('pageerror',e=>errors.push(e.message));
for(const locale of ['en','zh'])for(const width of [1440,768,390])for(const theme of ['light','dark']){
 await p.setViewport({width,height:900});const path=(locale==='zh'?'/zh':'')+'/solutions/retail-analytics/';const url=base+path;
 const raw=await (await fetch(url)).text();assert(raw.includes(locale==='zh'?'把零售数据':'Turn retail questions into customer decisions'));assert(raw.includes('Lucas Martin'));assert(raw.includes('https://datus.ai'+path));
 assert.equal((await p.goto(url,{waitUntil:'networkidle0'})).status(),200);await p.evaluate(()=>document.querySelector('[data-reject]')?.click());
 if(await p.$eval('html',e=>e.getAttribute('data-theme'))!==theme)await click('.nordic-theme-toggle');await p.waitForFunction(t=>document.documentElement.dataset.theme===t,{},theme);
 assert.equal(await p.$eval('html',e=>e.lang),locale==='zh'?'zh-CN':'en-US');assert.equal(await p.$$eval('h1',e=>e.length),1);
 await click('.retail-policy-switch button:nth-child(2)');await p.waitForFunction(()=>document.querySelector('.retail-decision-metrics strong')?.textContent?.startsWith('1'));assert(await p.$('.retail-daniel-card.is-excluded'));await click('.retail-policy-switch button:first-child');await p.waitForFunction(()=>document.querySelector('.retail-decision-metrics strong')?.textContent?.startsWith('3'));await click('#retail-tab-1');await p.waitForSelector('.retail-margin-bars');await click('#retail-tab-2');await p.waitForSelector('.retail-return-proof');await p.focus('#retail-tab-2');await p.keyboard.press('ArrowRight');await p.waitForSelector('#retail-question-panel .retail-plot');await click('.retail-evidence summary');
 const initial=await p.$$eval('.retail-table tbody tr',e=>e.length);assert(initial>3);await click('.retail-filters button:nth-child(2)');await p.waitForFunction(()=>document.querySelectorAll('.retail-table tbody tr').length===3);assert.equal(await p.$$eval('.retail-table tbody tr',e=>e.length),3);await click('.retail-filters button:first-child');assert.equal(await p.$$eval('.retail-table tbody tr',e=>e.length),initial);
 const overflow=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);assert(!overflow,`${locale}/${width}/${theme} overflow`);
 if(locale==='zh'){const links=await p.$$eval('.retail-resources a[href^="/"]',as=>as.map(a=>a.getAttribute('href')));assert(links.every(h=>h.startsWith('/zh')||h.startsWith('/blog/')),JSON.stringify(links));}

 if(width!==768){await p.evaluate(()=>document.querySelector('.retail-decision-band').scrollIntoView({behavior:'instant',block:'start'}));await p.screenshot({path:`/tmp/datus-retail-qa/decision-${locale}-${width}-${theme}.png`});}
 results.push({locale,width,theme,initial,filtered:3,baseline:3,higherThreshold:1,overflow});console.log('Passed',locale,width,theme);
}
assert.equal(errors.length,0,errors.join('\n'));writeFileSync('/tmp/datus-retail-qa/results.json',JSON.stringify(results,null,2));console.log('PASS: 12 locale/viewport/theme combinations; SSR, headings, language, customer filtering, localized links and no page overflow/errors.');
}finally{await b.close();}
