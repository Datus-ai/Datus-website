import assert from 'node:assert/strict';
import puppeteer from 'puppeteer';
const base=process.env.DATUS_PREVIEW_URL||'http://127.0.0.1:4173';
assert(/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(base),'Use a local preview for composition checks.');
const routes=['/pricing/','/solutions/embedded-analytics/','/templates/','/templates/retail-dashboard/','/templates/retail-inventory-analysis/','/templates/running-analytics-dashboard/'];
const browser=await puppeteer.launch({headless:true,executablePath:process.env.PUPPETEER_EXECUTABLE_PATH});
let passed=0;
async function frameBounds(page){
 // Only the local report previews inherit the site theme and expose an inner <main>.
 const previews = '.g-preview iframe, .g-embedded-preview iframe';
 await page.waitForFunction(selector=>[...document.querySelectorAll(selector)].every(e=>e.getAttribute('src').includes('theme='+(document.documentElement.dataset.theme||'light'))),{},previews);
 async function check(handle){const frame=await handle.contentFrame();assert(frame,'Preview frame exists');await frame.waitForSelector('main');await frame.waitForFunction(()=>document.readyState==='complete');const bounds=await frame.evaluate(()=>{const panels=document.querySelector('.summary-panels'),footer=document.querySelector('.summary-foot');return {url:location.pathname,height:innerHeight,scroll:document.documentElement.scrollHeight,width:innerWidth,scrollWidth:document.documentElement.scrollWidth,overlap:!!(panels&&footer&&panels.getBoundingClientRect().bottom>footer.getBoundingClientRect().top)};});assert(bounds.scroll<=bounds.height+2,JSON.stringify(bounds));assert(bounds.scrollWidth<=bounds.width+2,JSON.stringify(bounds));assert.equal(bounds.overlap,false,JSON.stringify(bounds));for(const child of await frame.$$('iframe'))await check(child);}
 for(const handle of await page.$$(previews))await check(handle);
}

async function sectionBounds(page){const result=await page.evaluate(()=>{const budget=innerHeight-document.querySelector('.site-nav').getBoundingClientRect().height-24;return {budget,sections:[...document.querySelectorAll('main>section')].map(s=>({name:s.id||s.querySelector('h1,h2')?.textContent||s.className,height:Math.ceil(s.getBoundingClientRect().height)}))};});for(const s of result.sections)assert(s.height<=result.budget+2,`${s.name}: ${s.height}px > ${result.budget}px`);}
try{for(const route of routes)for(const zh of [false,true])for(const [width,height] of [[1366,768],[1440,900]])for(const theme of ['light','dark']){
 const context=await browser.createBrowserContext(),page=await context.newPage();const errors=[],posts=[];
 await page.setViewport({width,height});await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);await page.evaluateOnNewDocument(t=>{try{localStorage.setItem('datus-home-theme',t)}catch{}},theme);
 page.on('pageerror',e=>errors.push(e.message));await page.setRequestInterception(true);page.on('request',r=>{if(r.method()==='POST')posts.push(r.url());return r.url().startsWith(base)||/^(data:|blob:)/.test(r.url())?r.continue():r.abort();});
 await page.goto(base+(zh?'/zh':'')+route,{waitUntil:'load'});await page.evaluate(async()=>document.fonts.ready);await sectionBounds(page);await frameBounds(page);
 if(route==='/pricing/'){
  const plans=await page.$$eval('.pricing-plans article',cards=>cards.map(card=>({
   action:card.querySelector('.btn')?.getBoundingClientRect().bottom,
   bottom:card.getBoundingClientRect().bottom,
   details:card.querySelector('.plan-details')?.getAttribute('href'),
  })));
  assert.deepEqual(plans.map(plan=>plan.details),['cli','studio','enterprise'].map(product=>(zh?'/zh':'')+'/products/'+product+'/'));
  assert(plans.every(plan=>plan.action>0 && plan.bottom<=height-16),JSON.stringify(plans));
 }
 if(route==='/templates/')for(const button of await page.$$('.g-template-tabs button')){await button.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await button.click();await sectionBounds(page);}
 if(route==='/templates/retail-dashboard/'||route==='/templates/retail-inventory-analysis/'){
  const video = route === '/templates/retail-dashboard/' ? 'Ai9_tjreEMA' : 'tjQnKKJyzSA';
  const player = await page.$eval('#lakeshore-demo iframe', e => ({ src: e.src, title: e.title, loading: e.loading }));
  assert.equal(player.src, 'https://www.youtube-nocookie.com/embed/' + video + '?rel=0');
  assert(player.title && player.loading === 'lazy');
  assert.equal(await page.$eval('#lakeshore-demo figcaption a', e => e.href), 'https://www.youtube.com/watch?v=' + video);
  const buttons=await page.$$('.g-preview-tabs button');for(const [i,button] of buttons.entries()){await button.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await button.click();await page.waitForFunction(i=>document.querySelector('.g-preview iframe').getAttribute('src').includes(['dashboard-summary.html','report-summary.html','application.html'][i]),{},i);await frameBounds(page);await sectionBounds(page);}
 }
 if(route==='/templates/retail-dashboard/'||route==='/templates/running-analytics-dashboard/'){assert.equal(await page.$$eval('.g-metric-card',es=>es.length),3);assert((await page.$eval('.g-metric-deck',e=>e.textContent)).includes(route.includes('running-analytics')?'868':'75,901.99'));for(const code of (route.includes('running-analytics')?['run_session_count','coros_training_load','measured_run_distance_km']:['gross_margin_ratio','units_sold','net_sales'])){await page.$eval('.g-deck-card[data-position="0"]',e=>e.scrollIntoView({block:'center',behavior:'instant'}));await page.click('.g-deck-card[data-position="0"]');await page.waitForFunction(code=>document.querySelector('.g-deck-card[data-position="0"]').dataset.metric===code,{},code);await sectionBounds(page);}}
 assert.deepEqual(errors,[]);assert.deepEqual(posts,[]);await context.close();passed++;console.log('PASS',route,zh?'zh':'en',width,height,theme);
}console.log(`PASS ${passed} desktop compositions, including section bounds and nested preview bounds.`);}finally{await browser.close();}
