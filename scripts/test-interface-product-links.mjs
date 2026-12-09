import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import puppeteer from 'puppeteer';

const base = process.env.DATUS_PREVIEW_URL || 'http://127.0.0.1:4173';
const out = process.env.DATUS_QA_DIR || '/tmp/datus-interface-links';
const origin = new URL(base).origin;
assert.ok(['localhost','127.0.0.1','[::1]'].includes(new URL(base).hostname),'Use a local preview.');
await mkdir(out, {recursive:true});
const browser = await puppeteer.launch({headless:true,args:['--no-sandbox']});
const results = [];
try {
  for (const zh of [false,true]) for (const theme of ['light','dark']) for (const [width,height] of [[1280,720],[390,844]]) {
    const context = await browser.createBrowserContext();
    const page = await context.newPage();
    const errors = [], ga = [];
    page.on('pageerror',e=>errors.push(e.message));
    await page.setViewport({width,height});
    await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
    await page.evaluateOnNewDocument(t=>localStorage.setItem('datus-home-theme',t),theme);
    await page.setRequestInterception(true);
    page.on('request',r=>{
      if(/google-analytics|googletagmanager/.test(r.url()))ga.push(r.url());
      (r.url().startsWith(origin)||r.url().startsWith('data:')?r.continue():r.abort()).catch(()=>{});
    });
    const prefix = zh?'/zh':'';
    const route = prefix+'/mcp/';
    const response = await page.goto(base+route+'?preview=product-links',{waitUntil:'networkidle0'});
    assert.equal(response.status(),200);
    const html = await response.text();
    const state = await page.evaluate(()=>({
      links:[...document.querySelectorAll('main a')].map(a=>({href:a.getAttribute('href'),text:a.textContent.trim()})),
      overflow:document.documentElement.scrollWidth>innerWidth+1,
      canonical:document.querySelector('link[rel="canonical"]').href,
      language:document.documentElement.lang,
    }));
    const product = prefix+'/products/cli/';
    const semantic = prefix+'/solutions/semantic-layer/';
    const client = prefix+'/integrations/claude-code/';
    assert.ok(state.links.some(a=>a.text==='Datus Agent'&&a.href===product),'Missing inline Datus Agent link');
    assert.equal(state.links.filter(a=>a.href===product).length,2,'Hero and body must both link to Agent');
    assert.equal(state.links.filter(a=>a.href===semantic).length,2,'Body and closing must both link to semantic layer');
    assert.ok(state.links.some(a=>a.href===client),'Missing client example link');
    assert.ok(state.links.filter(a=>a.href.startsWith('/')).every(a=>!zh||a.href.startsWith('/zh/')||a.href.startsWith('/blog/')),'Internal link changed the language');
    assert.ok(state.links.some(a=>a.href==='https://docs.datus.ai/dev/integration/mcp/'));
    assert.equal(state.canonical,'https://datus.ai'+route);
    assert.equal(state.language,zh?'zh-CN':'en-US');
    assert.ok(!state.overflow);
    for (const target of [product,semantic,client]) {
      assert.ok(html.includes('href="'+target+'"'),'Link must exist before JavaScript');
      const res = await fetch(base+target);
      assert.equal(res.status,200,'Broken internal destination: '+target);
      assert.ok((await res.text()).includes('https://datus.ai'+target));
    }
    const anchor = await page.evaluateHandle(p=>[...document.querySelectorAll('main a')].find(a=>a.textContent.trim()==='Datus Agent'&&a.getAttribute('href')===p),product);
    await anchor.asElement().focus();
    assert.equal(await page.evaluate(()=>document.activeElement.getAttribute('href')),product);
    const navigation = page.waitForNavigation({waitUntil:'networkidle0'});
    await anchor.asElement().press('Enter');
    await navigation;
    assert.equal(new URL(page.url()).pathname,product);
    assert.equal(await page.$eval('link[rel="canonical"]',e=>e.href),'https://datus.ai'+product);
    const semanticResponse = await page.goto(base+semantic,{waitUntil:'networkidle0'});
    assert.equal(semanticResponse.status(),200);
    const semanticHtml = await semanticResponse.text();
    const readingHtml = semanticHtml.match(/<section[^>]*class="[^"]*solution-reading[^"]*"[^>]*>[\s\S]*?<\/section>/)?.[0];
    assert.ok(readingHtml?.includes('href="'+client+'"'),'Client example must appear in prerendered reading links');
    const reading = await page.$eval('.solution-reading',(section,client)=>({
      height:section.getBoundingClientRect().height,
      clientLinks:[...section.querySelectorAll('a')].filter(a=>a.getAttribute('href')===client).length,
      overflow:document.documentElement.scrollWidth>innerWidth+1,
    }),client);
    assert.equal(reading.clientLinks,1);
    assert.ok(!reading.overflow);
    if(width>=1280)assert.ok(reading.height<=height-96,'Reading section must fit a normal desktop view');
    const example = await page.$('.solution-reading a[href="'+client+'"]');
    await example.focus();
    const exampleNavigation = page.waitForNavigation({waitUntil:'networkidle0'});
    await example.press('Enter');
    await exampleNavigation;
    assert.equal(new URL(page.url()).pathname,client);
    assert.equal(await page.$eval('link[rel="canonical"]',e=>e.href),'https://datus.ai'+client);
    assert.deepEqual(errors,[]);
    assert.deepEqual(ga,[]);
    results.push({route,theme,width,height,passed:true,product,semantic,client,readingSectionHeight:reading.height,links:state.links});
    await context.close();
  }
  await writeFile(out+'/results.json',JSON.stringify(results,null,2));
  console.log('PASS '+results.length+' locale/theme/viewport cases: prerendered body links, CTA language, semantic-layer examples, keyboard navigation and destination pages.');
} finally {await browser.close();}
