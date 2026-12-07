import assert from 'node:assert/strict';
import { preview } from 'vite';
import puppeteer from 'puppeteer';

// The browser really restores cached documents; only the external SDK and
// collection receiver are replaced. Nothing is transmitted to Google.
const mockGA = `(() => {
  const id = 'G-EPVCH78EZP';
  let storage = 'denied', page = {};
  function command(args) {
    if (window['ga-disable-' + id]) return;
    if (args[0] === 'consent') {
      if (args[2].analytics_storage) storage = args[2].analytics_storage;
      if (storage === 'granted') document.cookie = 'datus_website_ga=test; Path=/';
    }
    let params;
    if (args[0] === 'config') { page = args[2]; if (page.send_page_view !== false) params = page; }
    else if (args[0] === 'event' && args[1] === 'page_view') params = { ...page, ...args[2] };
    if (params) {
      const query = new URLSearchParams({storage, location: params.page_location, referrer: params.page_referrer || '', navigation: params.navigation_type || 'initial'});
      fetch('https://www.google-analytics.com/g/collect?' + query).catch(() => {});
    }
  }
  window.dataLayer.forEach(command);
  window.gtag = function () { window.dataLayer.push(arguments); command(arguments); };
})();`;
const key = 'datus_website_cookie_consent';
const server = await preview({ preview: { host: '127.0.0.1', port: 0, allowedHosts: ['datus.ai'] } });
const base = `http://datus.ai:${server.httpServer.address().port}`;
const browser = await puppeteer.launch({ headless: true, ignoreDefaultArgs: ['--disable-back-forward-cache'], args: ['--host-resolver-rules=MAP datus.ai 127.0.0.1', '--no-proxy-server'] });
let passed = 0;
async function scenario(initial, path, change, forward = false) {
  const context = await browser.createBrowserContext(), page = await context.newPage();
  const views = [], errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.setRequestInterception(true);
  page.on('request', request => {
    if (request.url().includes('googletagmanager.com/gtag/js')) return request.respond({status:200, contentType:'application/javascript', body:mockGA});
    if (request.url().includes('google-analytics.com')) {
      const u = new URL(request.url()); views.push(Object.fromEntries(u.searchParams));
      return request.respond({status:204, headers:{'access-control-allow-origin':'*'}});
    }
    if (request.url().startsWith(base)) return request.continue();
    return request.respond({status:200, headers:{'access-control-allow-origin':'*'}, contentType:'application/json', body:'{}'});
  });
  await page.evaluateOnNewDocument(({initial,key}) => {
    if (!sessionStorage.getItem('restoration-test-seeded')) {
      sessionStorage.setItem('restoration-test-seeded','yes');
      if (initial !== 'unknown') localStorage.setItem(key,JSON.stringify({necessary:true,analytics:initial==='granted',version:'2026-10-15',savedAt:Date.now()}));
    }
    window.__showEvents = [];
    window.addEventListener('pageshow', event => window.__showEvents.push(event.persisted));
  }, {initial,key});
  try {
    await page.goto(base + path + '?code=private#private', {waitUntil:'networkidle0', referer:'https://www.google.com/search?q=private'});
    assert.equal(views.length, initial === 'rejected' ? 0 : 1);
    await page.evaluate(() => { const draft = document.createElement('textarea'); draft.id='restoration-draft'; draft.value='unsaved draft'; document.body.append(draft); window.__draftMarker='kept'; });
    if (change === 'write-failed-refusal') {
      await page.evaluate(() => { Storage.prototype.setItem=function(){throw new DOMException('blocked');}; });
      await page.click('[data-cookie-settings]'); await page.click('.cookie-ui__dialog [data-reject]');
    }
    if (change === 'blocked-refusal') {
      await page.evaluate(() => { Storage.prototype.setItem=function(){throw new DOMException('blocked');}; });
      await page.click('.cookie-ui__banner [data-reject]');
      await page.evaluate(() => { Storage.prototype.getItem=function(){throw new DOMException('blocked');}; });
    }
    await page.goto(base + '/products/studio/', {waitUntil:'networkidle0'});
    if (change === 'reject') {
      await page.click('[data-cookie-settings]'); await page.click('.cookie-ui__dialog [data-reject]');
    } else if (change === 'accept') {
      await page.click('[data-cookie-settings]'); await page.click('#cookie-analytics'); await page.click('.cookie-ui__dialog [data-save]');
      await page.waitForNetworkIdle({idleTime:100});
    } else if (change === 'expire') {
      await page.evaluate(key => localStorage.setItem(key,JSON.stringify({necessary:true,analytics:true,version:'2026-10-15',savedAt:Date.now()-181*86400000})),key);
    }
    const before = views.length;
    await page.goBack({waitUntil:'load'});
    await page.waitForFunction(() => window.__showEvents?.at(-1) === true, {timeout:10000});
    await page.waitForNetworkIdle({idleTime:100});
    const refused = change === 'reject' || change === 'blocked-refusal' || change === 'write-failed-refusal' || (initial === 'rejected' && change !== 'accept');
    const restored = views.slice(before);
    assert.equal(restored.length, refused ? 0 : 1, `${initial}/${change}: one view per restored document`);
    if (!refused) {
      assert.equal(restored[0].location, base + path);
      assert.equal(restored[0].navigation,'back_forward_cache');
      assert.equal(restored[0].storage, change === 'expire' || initial === 'unknown' ? 'denied' : 'granted');
      assert.equal(restored[0].referrer, '', 'Do not replay the original search referrer on restore');
    }
    assert.equal(await page.evaluate(() => window.__draftMarker),'kept');
    assert.equal(await page.$eval('#restoration-draft',e=>e.value),'unsaved draft');
    assert.equal(await page.evaluate(() => window.dataLayer?.filter(e=>e[0]==='config').length || 0),initial==='rejected'&&change!=='accept'?0:1);
    assert.equal(await page.evaluate(() => window['ga-disable-G-EPVCH78EZP']),refused);
    assert.equal((await page.cookies()).some(c=>/^datus_website_ga/.test(c.name)),!refused && change!=='expire' && (initial==='granted'||change==='accept'));
    const after = views.length;
    await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:false})));
    await page.waitForNetworkIdle({idleTime:100});
    assert.equal(views.length,after,'Normal pageshow must not add a second view');
    if (forward) {
      await page.goForward({waitUntil:'load'});
      await page.waitForFunction(() => window.__showEvents?.at(-1) === true, {timeout:10000});
      await page.waitForNetworkIdle({idleTime:100});
      assert.equal(views.length,after+(refused?0:1));
      assert.equal(await page.evaluate(() => window.dataLayer?.filter(e=>e[0]==='config').length||0),initial==='rejected'?0:1);
    }
    assert.deepEqual(errors,[]);
    console.log(`PASS ${path}: ${initial}, ${change || 'unchanged'}, real cached ${forward?'back/forward':'back'}; draft retained`);
    passed++;
  } finally { await context.close(); }
}
try {
  await scenario('granted','/',null,true);
  await scenario('unknown','/',null,true);
  await scenario('rejected','/',null,true);
  await scenario('granted','/zh/security/','reject');
  await scenario('rejected','/blog/row-level-security-ai-analytics/','accept');
  await scenario('granted','/','expire');
  await scenario('unknown','/','blocked-refusal');
  await scenario('granted','/','write-failed-refusal');
  console.log(`PASS ${passed} actual back/forward-cache scenarios. All collection requests intercepted; no real analytics sent.`);
} finally {
  let timer;
  try { await Promise.race([browser.close(),new Promise(resolve=>{timer=setTimeout(resolve,5000);})]); }
  finally {
    clearTimeout(timer); browser.disconnect();
    if(browser.process()?.exitCode===null)browser.process().kill('SIGKILL');
    server.httpServer.closeAllConnections(); await new Promise(resolve=>server.httpServer.close(resolve));
  }
}
