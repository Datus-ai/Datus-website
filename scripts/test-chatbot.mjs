// Build the site first, then run with DATUS_PREVIEW_URL set to a local preview.
import assert from 'node:assert/strict';
import puppeteer from 'puppeteer';

const base = process.env.DATUS_PREVIEW_URL || 'http://127.0.0.1:4173';
assert(/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(base));
const browser = await puppeteer.launch({ headless: true });
const errors = [];
let pages = 0;
try {
  for (const zh of [false, true]) for (const [width, height] of [[1366,768], [1440,900], [390,844], [320,640], [768,1024]]) for (const theme of ['light','dark']) {
    const page = await browser.newPage();
    const path = zh ? '/zh/chatbot/' : '/chatbot/';
    await page.setCacheEnabled(false);
    await page.setViewport({width, height});
    await page.emulateMediaFeatures([{ name:'prefers-reduced-motion', value:'reduce' }]);
    await page.evaluateOnNewDocument(t => {
      localStorage.setItem('datus-home-theme', t);
      localStorage.setItem('datus_website_cookie_consent', JSON.stringify({
        necessary:true, analytics:false, version:'2026-10-15', savedAt:Date.now(),
      }));
    }, theme);
    await page.setRequestInterception(true);
    page.on('request', r => {
      if (r.method() !== 'GET') errors.push(r.method());
      if (r.url().startsWith('https://api.github.com/repos/Datus-ai/Datus-agent')) {
        return r.respond({status:200, headers:{'Access-Control-Allow-Origin':'*'},
          contentType:'application/json', body:'{"stargazers_count":1000}'});
      }
      return r.url().startsWith(base + '/') || /^(data:|blob:)/.test(r.url()) ? r.continue() : r.abort();
    });
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type()==='error') errors.push(m.text()); });
    const response = await page.goto(base + path + '?ref=sample',{waitUntil:'load'});
    assert.equal(response.status(), 200);
    const html = await response.text();
    for (const name of ['Maya Chen','Sofia Rivera','Daniel Brooks']) assert(html.includes('>' + name + '</th>'));
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.$eval('html', e=>e.dataset.theme), theme);
    const links = await page.$$eval('main .chatbot-actions a', els=>els.map(a=>a.getAttribute('href')));
    for (const [i,placement] of ['hero','closing'].entries()) {
      assert.equal(links[i*2+1], zh ? '/zh/book-a-demo/' : '/book-a-demo/');
      const studio = new URL(links[i*2]);
      assert.equal(studio.origin, 'https://studio.datus.ai');
      assert.equal(studio.searchParams.get('utm_content'), (zh ? 'zh_' : '') + 'chatbot_' + placement);
    }
    const buttons = await page.$$('.sample-chat__prompts button');
    assert.equal(buttons.length,3);
    for (const step of [0,1,2,3]) {
      const i = step % buttons.length;
      if (step) await buttons[i].click();
      await page.waitForFunction(i => document.querySelectorAll('.sample-chat__prompts button')[i].ariaPressed==='true', {}, i);
      const current = await page.$eval('.sample-chat tbody', e=>e.innerText);
      assert(current.includes(['Maya Chen','33.3%','11.4%'][i]), current);
      if (i===2) assert(current.includes('3 / 9') && current.includes('4 / 35'));
      const bounds = await page.evaluate(() => {
        const bottom = selector => document.querySelector(selector).getBoundingClientRect().bottom;
        const controls = document.querySelectorAll('.sample-chat table, .sample-chat button, .chatbot-actions a');
        return {
          hero:bottom('.sample-chat') + scrollY,
          available:innerHeight - bottom('.site-nav') - 24,
          tallest:Math.max(...[...document.querySelectorAll('main > section')].map(s=>s.getBoundingClientRect().height)),
          fits:[...controls].every(el=>el.getBoundingClientRect().right<=innerWidth+1),
        };
      });
      assert(bounds.fits, path + ' ' + width);
      if (width >= 1366) {
        assert(bounds.hero<=height-16 && bounds.tallest<=bounds.available+2, JSON.stringify(bounds));
      }
    }
    await page.click('.sample-chat__rule button');
    await page.waitForSelector('.sample-chat__sql[open]');
    const sql = await page.$eval('.sample-chat__sql code', el=>el.textContent);
    const href = await page.$eval('.sample-chat__sql a[download]', el=>el.href);
    assert.equal(decodeURIComponent(href.slice(href.indexOf(',')+1)),sql);
    assert(sql.includes('Lucas Martin') && sql.includes('NULLIF') && sql.includes('what_if_units'));
    await page.keyboard.press('Escape');
    assert.equal(await page.$('.sample-chat__sql[open]'),null);
    await page.close();
    pages++;
  }
  assert.deepEqual(errors,[]);
  console.log('PASS', pages, 'chatbot previews with follow-ups, SQL and CTA checks');
} finally {
  await browser.close();
}
