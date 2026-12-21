import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
import puppeteer from 'puppeteer';
import { GUIDE_PATH } from '../src/modules/whitepaper/guide.mjs';

const base = process.env.DATUS_PREVIEW_URL || 'http://127.0.0.1:4291';
assert.match(base, /^http:\/\/127\.0\.0\.1:\d+$/);
const screenshots = process.env.DATUS_GUIDE_SCREENSHOTS;
if (screenshots) await mkdir(screenshots, { recursive: true });
const html = path => readFile('dist' + path + 'index.html', 'utf8');
const pages = [
  '/solutions/semantic-layer/', '/solutions/ontology/', '/solutions/ai-bi/',
  '/apache-ossie-converter/', '/templates/retail-inventory-analysis/',
];

for (const prefix of ['', '/zh']) {
  const home = await html(prefix + '/');
  const spotlight = [...home.matchAll(/class="nordic-resource__link" href="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(spotlight, [
    prefix + '/blog/datus-dosi-executable-business-context/', prefix + GUIDE_PATH, prefix + '/blog/ontology-for-ai-agents-five-approaches/',
  ]);
  for (const route of [...pages, '/templates/', '/newsletter/', GUIDE_PATH, GUIDE_PATH + 'check-email/']) {
    const raw = await html(prefix + route);
    assert(raw.includes('href="' + prefix + GUIDE_PATH + '"'), route);
    assert.equal(raw.split('field-guide--inline').length - 1, pages.includes(route) ? 1 : 0, route);
  }
}
for (const slug of ['semantic-layer-tools-list-osi', 'dbt-semantic-layer-metricflow', 'semantic-layer-based-ontology', 'data-context-layer-evaluation']) {
  const raw = await html('/blog/' + slug + '/');
  assert.equal(raw.split('field-guide--inline').length, 2);
  assert(raw.indexOf('field-guide--inline') < raw.indexOf('<h2 id="frequently-asked-questions"'));
}
assert(!(await html('/blog/')).includes('field-guide--inline'));

const browser = await puppeteer.launch({headless: true});
const errors = [];
async function snapshot(page, name, selector) {
  if (!screenshots) return;
  const target = selector ? await page.$(selector) : page;
  await target.screenshot({ path: screenshots + '/' + name + '.png' });
}

try {
  for (const [route, width, dark] of [
    ['/',1366,false], ['/zh/',1440,true], ['/',390,false], ['/zh/',375,true],
    ['/blog/semantic-layer-tools-list-osi/',1366,false], ['/blog/dbt-semantic-layer-metricflow/',390,true],
    ['/solutions/semantic-layer/',1366,true], ['/zh/solutions/ontology/',390,false],
    ['/templates/retail-inventory-analysis/',1440,false], ['/zh/apache-ossie-converter/',1366,false],
  ]) {
    const p = await browser.newPage();
    const mobile = width < 600;
    const zh = route.startsWith('/zh/');
    const blog = route.startsWith('/blog/');
    const prefix = zh ? '/zh' : '';
    const height = mobile ? 844 : width === 1366 ? 768 : 900;
    const id = route.replaceAll('/','_') + width;
    p.setDefaultTimeout(6000);
    p.on('pageerror', e => errors.push([route,e.message]));
    p.on('console', m => { if (/hydration|hydrating|Minified React error/.test(m.text())) errors.push([route,m.text()]); });
    await p.setViewport({width,height});
    await p.setRequestInterception(true);
    p.on('request', r => r.url().startsWith(base + '/') && r.method() === 'GET' || r.url().startsWith('data:') ? r.continue() : r.abort());
    await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
    await p.evaluateOnNewDocument(dark => {
      if (window !== window.top) return; // Leave isolated report frames untouched.
      localStorage.setItem('datus-home-theme', dark ? 'dark' : 'light');
      localStorage.setItem('datus_website_cookie_consent', JSON.stringify({necessary:true,analytics:false,version:'2026-10-15',savedAt:Date.now()}));
    },dark);
    await p.goto(base + route,{waitUntil:'load'});
    await p.evaluate(() => document.fonts.ready);
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),id);
    const guide = '.field-guide--' + (mobile && !blog ? 'mobile' : 'menu');
    const panel = mobile && !blog ? '.site-nav__mobile' : '.nav-dd__menu--resources';
    if (mobile) await p.click('.site-nav__burger');
    else await p.hover('.nav-dd:has(.nav-dd__menu--resources) > button');
    await p.waitForSelector(guide,{visible:true});
    await p.$eval(guide, el => el.scrollIntoView({block:'nearest',behavior:'instant'}));
    await p.waitForFunction(s => {
      const img = document.querySelector(s+' img');
      return img.naturalWidth > 0 && img.getBoundingClientRect().width > 0;
    },{},guide);
    const menu = await p.$$eval(panel+' a', els=>els.map(el=>el.pathname));
    for (const link of [prefix+'/blog/',prefix+'/templates/',prefix+GUIDE_PATH]) assert(menu.includes(link),id+link);
    const inView = el => {
      const r = el.getBoundingClientRect();
      return r.x >= 0 && r.right <= innerWidth+1 && r.top >= -1 && r.bottom <= innerHeight+1;
    };
    assert(await p.$eval(guide,inView),id);
    if (mobile || !blog) await snapshot(p,id+'-menu', mobile ? null : panel);
    if (mobile && blog) assert.equal(await p.$eval('.site-nav__links',el=>el.getBoundingClientRect().left),0);
    if (mobile) await p.click('.site-nav__burger');
    else await p.mouse.move(1,1);
    const home = route === '/' || route === '/zh/';
    const container = home ? '.nordic-resources' : '.field-guide-wrap';
    const link = home ? '.nordic-resource--guide a' : '.field-guide--inline';
    await p.$eval(container, el => el.scrollIntoView({block:'center',behavior:'instant'}));
    await p.waitForFunction(sel => [...document.querySelectorAll(sel+' img')].every(img=>img.naturalWidth>0),{},home && mobile ? link : container);
    const bounds = await p.$eval(container, el => [el.offsetHeight,el.scrollWidth,el.clientWidth,document.querySelector('header.site-nav').offsetHeight]);
    console.log(id,bounds);
    assert(bounds[1]<=bounds[2]+1,id);
    if (!mobile) assert(bounds[0] <= height-bounds[3],id+' too tall');
    assert.equal(await p.$eval(link,el=>el.pathname),prefix+GUIDE_PATH);
    assert.equal(await p.$eval(link,el=>getComputedStyle(el).textDecorationLine),'none');
    await snapshot(p,id+'-card',home && mobile ? '.nordic-resource--guide' : container);
    await Promise.all([p.waitForNavigation({waitUntil:'load'}), p.click(link)]);
    assert.equal(new URL(p.url()).pathname,prefix+GUIDE_PATH);
    await p.waitForSelector('.guide-form');
    await p.close();
  }
  assert.deepEqual(errors,[]);
  console.log('PASS guide entry points, localized links, dropdowns, responsive cards and landing pages.');
} finally { await browser.close(); }
