import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import ts from 'typescript';
import { preview } from 'vite';
import puppeteer from 'puppeteer';

const source = await fs.readFile('src/lib/analytics-campaign.ts', 'utf8');
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext } }).outputText;
const { analyticsCampaign } = await import('data:text/javascript;base64,' + Buffer.from(compiled).toString('base64'));
assert.deepEqual(analyticsCampaign('?utm_source=linkedin&utm_medium=social&utm_campaign=launch_2026&utm_content=post-1'), {
  campaign_source: 'linkedin', campaign_medium: 'social', campaign_name: 'launch_2026', campaign_content: 'post-1',
});
assert.deepEqual(analyticsCampaign('?utm_source=claude.ai'), { campaign_source: 'claude.ai' });
assert.deepEqual(analyticsCampaign('?utm_source=linkedin&utm_term=private&email=private%40example.invalid&code=private'), { campaign_source: 'linkedin' });
assert.deepEqual(analyticsCampaign('?utm_source=linkedin&utm_medium=social&utm_medium=email'), { campaign_source: 'linkedin' });
for (const search of [
  '', '?utm_campaign=launch', '?utm_source=', '?utm_source=linkedin&utm_source=google',
  '?utm_source=private%40example.invalid&utm_medium=email', '?utm_source=https%3A%2F%2Fexample.com',
  '?utm_source=private%0Avalue', '?utm_source=two%20words', '?utm_source=' + 'x'.repeat(101),
]) assert.deepEqual(analyticsCampaign(search), {}, search);
assert.equal(analyticsCampaign('?utm_source=' + 'x'.repeat(100)).campaign_source.length, 100);
console.log('PASS 14 campaign parsing checks');

// Optionally use an already downloaded public SDK. Never fetch or send analytics
// from this test. The ordinary test double checks the same event/config contract.
const mockSDK = `(() => {
  let config = {}, storage = 'denied';
  function command(a) {
    if (window['ga-disable-G-EPVCH78EZP']) return;
    if (a[0] === 'consent') storage = a[2].analytics_storage || storage;
    let event;
    if (a[0] === 'config') { config = a[2]; if (config.send_page_view !== false) event = ['page_view', {}]; }
    if (a[0] === 'event') event = [a[1], a[2] || {}];
    if (!event) return;
    const p = {...config, ...event[1]};
    const values = {en:event[0], dl:p.page_location, dr:p.page_referrer || '', gcs:storage === 'granted' ? 'G101' : 'G100'};
    for (const [field,key] of Object.entries({campaign_source:'cs',campaign_medium:'cm',campaign_name:'cn',campaign_content:'cc'})) if (p[field]) values[key] = p[field];
    fetch('https://www.google-analytics.com/g/collect?' + new URLSearchParams(values)).catch(() => {});
  }
  window.dataLayer.forEach(command);
  window.gtag = function() { window.dataLayer.push(arguments); command(arguments); };
})();`;
const sdk = process.env.DATUS_GTAG_SDK_PATH ? await fs.readFile(process.env.DATUS_GTAG_SDK_PATH, 'utf8') : mockSDK;
const server = await preview({ preview: { host: '127.0.0.1', port: 0, allowedHosts: ['datus.ai'] } });
const port = server.httpServer.address().port;
const base = `http://datus.ai:${port}`;
const browser = await puppeteer.launch({ headless: true, ignoreDefaultArgs: ['--disable-back-forward-cache'], args: ['--host-resolver-rules=MAP datus.ai 127.0.0.1', '--no-proxy-server'] });
const results = [];
const tagged = '?utm_source=linkedin&utm_medium=social&utm_campaign=launch_2026&utm_content=post-1&utm_term=private&email=private%40example.invalid&code=private#private';

async function scenario(name, path, consent, query, expected, restore = false, local = false) {
  const context = await browser.createBrowserContext(), page = await context.newPage();
  const origin = local ? `http://127.0.0.1:${port}` : base;
  const events = [], errors = [], scripts = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.setRequestInterception(true);
  page.on('request', request => {
    const url = new URL(request.url());
    if (url.hostname === 'www.googletagmanager.com' && url.pathname === '/gtag/js') {
      scripts.push(url.pathname);
      return request.respond({ status: 200, contentType: 'application/javascript', body: sdk });
    }
    if (url.hostname.endsWith('google-analytics.com') || url.pathname.endsWith('/g/collect')) {
      for (const line of (request.postData() || '').split('\n')) events.push(Object.fromEntries(new URLSearchParams(url.search.slice(1) + (line ? '&' + line : ''))));
      return request.respond({ status: 204, headers: { 'access-control-allow-origin': '*' } });
    }
    if (request.url().startsWith(origin)) return request.continue();
    return request.respond({ status: 200, contentType: 'application/json', body: '{}', headers: { 'access-control-allow-origin': '*' } });
  });
  await page.evaluateOnNewDocument(consent => {
    if (!sessionStorage.getItem('campaign-test-seeded')) {
      sessionStorage.setItem('campaign-test-seeded', 'yes');
      if (consent !== 'unknown') localStorage.setItem('datus_website_cookie_consent', JSON.stringify({ necessary: true, analytics: consent === 'granted', version: '2026-10-15', savedAt: Date.now() }));
    }
    window.__restored = false;
    window.addEventListener('pageshow', e => { window.__restored = e.persisted; });
  }, consent);
  const views = () => events.filter(e => e.en === 'page_view');
  async function waitForViews(count) {
    const until = Date.now() + 7000;
    while (views().length < count && Date.now() < until) await new Promise(resolve => setTimeout(resolve, 100));
  }
  try {
    await page.goto(origin + path + query, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('.cookie-ui', { timeout: 10000 });
    if (consent === 'rejected' || local) {
      assert.equal(scripts.length, 0);
      assert.equal(events.length, 0);
    } else {
      await waitForViews(1);
      assert.equal(views().length, 1, 'Exactly one initial page view');
      const first = views()[0];
      assert.equal(first.dl, origin + path);
      assert.equal(first.cs, expected.cs);
      assert.equal(first.cm, expected.cm);
      assert.equal(first.cn, expected.cn);
      assert.equal(first.cc, expected.cc);
      assert.equal(first.gcs, consent === 'granted' ? 'G101' : 'G100');
      assert.equal(await page.evaluate(() => window.dataLayer.filter(a => a[0] === 'config').length), 1);
      assert.equal(await page.evaluate(() => window.dataLayer.find(a => a[0] === 'config')[2].send_page_view), false);
      const cookies = await page.cookies();
      if (consent === 'unknown') assert.equal(cookies.some(c => /^(?:_ga|datus_website_ga)/.test(c.name)), false);
      if (restore) {
        await page.goto(origin + '/products/studio/', { waitUntil: 'domcontentloaded' });
        await waitForViews(2);
        assert.equal(views().length, 2);
        assert.equal(views()[1].cs, undefined, 'Do not restamp a later page with the arrival campaign');
        // Cached documents do not fire a fresh load event. Navigate real browser
        // history, then wait for pageshow.persisted and the observed collection.
        const session = await page.createCDPSession();
        const history = await session.send('Page.getNavigationHistory');
        await session.send('Page.navigateToHistoryEntry', { entryId: history.entries[history.currentIndex - 1].id });
        await page.waitForFunction(() => window.__restored === true, { timeout: 10000 });
        await waitForViews(3);
        await new Promise(resolve => setTimeout(resolve, 300));
        await session.detach();
        assert.equal(views().length, 3, 'Exactly one cached-document return view');
        assert.equal(views()[2].cs, undefined, 'Do not replay arrival campaign on back navigation');
        assert.equal(views()[2].dr || '', '');
      }
    }
    assert.equal(JSON.stringify(events).includes('private'), false, 'No query text or fragments in collection');
    assert.deepEqual(errors, []);
    results.push({ name, events, sdkRequests: scripts.length });
    console.log('PASS ' + name);
  } catch (error) {
    if (process.env.DATUS_GA_RESULT_PATH) await fs.writeFile(process.env.DATUS_GA_RESULT_PATH, JSON.stringify({ failed: name, message: error.message, events, scripts, errors }, null, 2));
    throw error;
  } finally { await context.close(); }
}

try {
  const expected = { cs: 'linkedin', cm: 'social', cn: 'launch_2026', cc: 'post-1' };
  await scenario('English tagged arrival and real cached return', '/', 'granted', tagged, expected, true);
  await scenario('Chinese tagged arrival without storage consent', '/zh/security/', 'unknown', tagged, expected);
  await scenario('Static blog tagged arrival', '/blog/', 'granted', tagged, expected);
  await scenario('Saved refusal blocks all collection', '/', 'rejected', tagged, {});
  await scenario('Invalid source does not create campaign attribution', '/', 'granted', '?utm_source=private%40example.invalid&utm_campaign=launch#private', {});
  await scenario('Duplicate source is ignored', '/', 'granted', '?utm_source=linkedin&utm_source=google&code=private', {});
  await scenario('Untagged arrival has no invented source', '/', 'granted', '?code=private#private', {});
  await scenario('Local preview stays unmeasured', '/', 'granted', tagged, {}, false, true);
  if (process.env.DATUS_GA_RESULT_PATH) await fs.writeFile(process.env.DATUS_GA_RESULT_PATH, JSON.stringify({ sdk: process.env.DATUS_GTAG_SDK_PATH ? 'actual SDK, all collection intercepted' : 'test double', results, collectionDeliveredExternally: false }, null, 2));
  console.log(`PASS ${results.length} browser scenarios. No analytics delivered externally.`);
} finally {
  let timer;
  try { await Promise.race([browser.close(), new Promise(resolve => { timer = setTimeout(resolve, 5000); })]); }
  finally {
    clearTimeout(timer); browser.disconnect();
    if (browser.process()?.exitCode === null) browser.process().kill('SIGKILL');
    server.httpServer.closeAllConnections(); await new Promise(resolve => server.httpServer.close(resolve));
  }
}
