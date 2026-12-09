import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import puppeteer from 'puppeteer';

const base = process.env.DATUS_PREVIEW_URL || 'http://127.0.0.1:4173';
const out = process.env.DATUS_QA_DIR || '/tmp/datus-claude-code-qa';
const origin = new URL(base).origin;
const routes = ['/integrations/claude-code/', '/zh/integrations/claude-code/'];
const sizes = [[1280,720],[1366,768],[1440,900],[1920,1080],[1024,768],[768,1024],[390,844],[360,800]];
const expectedCommands = '/plugin marketplace add Datus-ai/dosi-plugins\n/plugin install dosi@dosi-plugins\n/reload-plugins';
await mkdir(out, { recursive: true });
const results = [];
const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
try {
  for (const route of ['/integrations/','/zh/integrations/','/mcp/','/zh/mcp/']) {
    const res = await fetch(base+route);
    assert.equal(res.status,200);
    const href = (route.startsWith('/zh/')?'/zh':'')+'/integrations/claude-code/';
    assert.ok((await res.text()).includes(`href="${href}"`),`missing crawlable link on ${route}`);
  }
  const artifact = await fetch(`${base}/examples/claude-code-northstar/observed-result.json`);
  assert.equal(artifact.status, 200);
  const observed = await artifact.json();
  assert.deepEqual(observed.rows.map(r => r.customer_id), [1,2,5]);
  const archive = await fetch(`${base}/examples/claude-code-northstar/northstar-example.zip`);
  assert.equal(archive.status, 200);
  assert.equal(Buffer.from(await archive.arrayBuffer()).subarray(0,2).toString(), 'PK');
  const sql = await fetch(`${base}/examples/claude-code-northstar/selection.sql`);
  assert.equal(sql.status, 200);
  assert.match(await sql.text(), /^SELECT /);

  for (const route of routes) for (const theme of ['light','dark']) for (const [width,height] of sizes) {
    const context = await browser.createBrowserContext();
    const page = await context.newPage();
    const errors = [], analytics = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type()==='error' && /hydration|React error/i.test(m.text())) errors.push(m.text()); });
    await page.setRequestInterception(true);
    page.on('request', r => {
      if (/google-analytics|googletagmanager/.test(r.url())) analytics.push(r.url());
      (r.url().startsWith(origin) || r.url().startsWith('data:') ? r.continue() : r.abort()).catch(()=>{});
    });
    await page.setViewport({ width,height });
    await page.emulateMediaFeatures([{ name:'prefers-reduced-motion',value:'reduce' }]);
    await page.evaluateOnNewDocument(t => localStorage.setItem('datus-home-theme', t), theme);
    const response = await page.goto(`${base}${route}?preview=claude-code`, { waitUntil:'networkidle0' });
    assert.equal(response.status(), 200);
    const html = await response.text();
    await page.evaluate(() => [...document.querySelectorAll('button')].find(b=>/Reject Non-Essential|拒绝非必要/.test(b.textContent))?.click());
    const zh = route.startsWith('/zh/');
    const layout = await page.evaluate(() => {
      const nav = document.querySelector('.site-nav').getBoundingClientRect().height;
      const hero = document.querySelector('.cc-hero');
      const intro = hero.getBoundingClientRect().top + scrollY - nav;
      return {
        overflow:document.documentElement.scrollWidth>innerWidth+1,
        theme:document.documentElement.dataset.theme,
        h1:document.querySelector('h1').textContent,
        sections:[...document.querySelectorAll('main section')].map(s=>({ title:s.querySelector('h1,h2')?.textContent,height:Math.ceil(s.getBoundingClientRect().height),max:innerHeight-nav-(s===hero?intro:12) })),
        localLinks:[...document.querySelectorAll('main a[href^="/"]')].map(a=>a.getAttribute('href')),
        canonical:document.querySelector('link[rel="canonical"]').href,
        lang:document.documentElement.lang,
        alternates:[...document.querySelectorAll('link[rel="alternate"][hreflang]')].map(a=>[a.hreflang,a.href]),
        primary:[...document.querySelectorAll('main .cc-actions>.btn-primary')].map(a=>a.getAttribute('href')),
        studio:document.querySelector('.cc-closing .btn-ghost').href,
        rows:[...document.querySelectorAll('.cc-result tbody tr')].map(e=>e.innerText),
        visiblePanels:[...document.querySelectorAll('[role="tabpanel"]')].filter(e=>getComputedStyle(e).display!=='none').length,
        footerBands:[...document.querySelectorAll('.site-footer>.global-demo-band')].filter(e=>getComputedStyle(e).display!=='none').length,
      };
    });
    assert.ok(!layout.overflow, 'horizontal overflow');
    assert.equal(layout.theme, theme);
    assert.ok(html.includes(layout.h1), 'body copy must exist before JavaScript');
    assert.equal(layout.canonical, `https://datus.ai${route}`);
    assert.equal(layout.lang, zh?'zh-CN':'en-US');
    assert.deepEqual(new Map(layout.alternates),new Map([['en','https://datus.ai/integrations/claude-code/'],['zh-Hans','https://datus.ai/zh/integrations/claude-code/'],['x-default','https://datus.ai/integrations/claude-code/']]));
    assert.deepEqual(layout.primary,[zh?'/zh/book-a-demo/':'/book-a-demo/',zh?'/zh/book-a-demo/':'/book-a-demo/']);
    assert.equal(new URL(layout.studio).origin,'https://studio.datus.ai');
    assert.equal(new URL(layout.studio).searchParams.get('utm_content'),zh?'zh_claude_code_closing':'claude_code_closing');
    assert.equal(layout.rows.length,observed.rows.length);
    for (const [i,r] of observed.rows.entries()) assert.ok(layout.rows[i].includes(r.full_name) && layout.rows[i].includes(r.customer_margin.toLocaleString('en-US',{minimumFractionDigits:2})));
    assert.equal(layout.visiblePanels,1);
    assert.equal(layout.footerBands,0);
    if (zh) assert.ok(layout.localLinks.every(h=>h.startsWith('/zh/')||h.startsWith('/blog/')||h.startsWith('/examples/')));
    if (width>=1280) assert.deepEqual(layout.sections.filter(s=>s.height>s.max+2),[],`section exceeds desktop viewport: ${JSON.stringify(layout.sections)}`);
    const other = zh?routes[0]:routes[1];
    assert.ok(await page.evaluate(other=>[...document.querySelectorAll('a')].some(a=>a.pathname===other&&new URL(a.href).searchParams.get('preview')==='claude-code'),other), 'language switch must preserve query');
    const tabs=await page.$$('.cc-demo-tabs button');
    await tabs[1].click();
    assert.ok(await tabs[1].evaluate(e=>e.getAttribute('aria-selected')==='true'&&!document.getElementById(e.getAttribute('aria-controls')).hidden));
    if(width>=1280) assert.ok(await page.$eval('.cc-hero',e=>e.getBoundingClientRect().height<=innerHeight-document.querySelector('.site-nav').getBoundingClientRect().height-12));
    await tabs[1].press('Home');
    assert.equal(await tabs[0].evaluate(e=>e.getAttribute('aria-selected')),'true');
    for (const item of await page.$$('.faq details')) {
      await item.evaluate(e=>e.open=true);
      if(width>=1280) assert.ok(await item.evaluate(e=>e.closest('section').getBoundingClientRect().height<=innerHeight-document.querySelector('.site-nav').getBoundingClientRect().height-10),'expanded FAQ exceeds desktop viewport');
      await item.evaluate(e=>e.open=false);
    }
    if (width===1280 && theme==='light') {
      await page.evaluate(() => Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.__copied=text}}}));
      await page.click('.cc-install button');
      assert.equal(await page.evaluate(()=>window.__copied),expectedCommands);
      await page.evaluate(() => Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw new Error('Denied')}}}));
      await page.click('.cc-install button');
      assert.match(await page.$eval('.cc-install button',e=>e.textContent),zh?/暂时无法复制/:/Copy unavailable/);
      await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'no-preference'}]);
      await page.click('.cc-demo-footer button');
      await page.waitForFunction(()=>document.querySelector('.cc-working'));
      const partial=await page.$eval('.cc-question',e=>e.textContent);
      assert.ok(partial.length<200);
      await page.waitForFunction(()=>document.querySelectorAll('.cc-result tbody tr').length===3,{timeout:7000});
    }
    if(width===1280||width===390) {
      await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
      await page.screenshot({path:`${out}/${zh?'zh':'en'}-${theme}-${width}.png`});
    }
    assert.deepEqual(errors,[]);
    assert.deepEqual(analytics,[]);
    results.push({route,theme,width,height,passed:true,layout,pageErrors:errors.length,gaRequests:analytics.length});
    await context.close();
  }
  await writeFile(`${out}/results.json`,JSON.stringify(results,null,2));
  console.log(`PASS ${results.length} bilingual/theme/viewport cases; tabs, replay, clipboard, sources, download assets and locale/CTA paths.`);
} finally { await browser.close(); }
