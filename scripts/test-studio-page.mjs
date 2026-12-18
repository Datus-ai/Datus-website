// Run after npm run build:all.
import assert from 'node:assert/strict';
import { preview } from 'vite';
import puppeteer from 'puppeteer';

const server = await preview({ preview: { host: '127.0.0.1', port: 0 } });
const site = 'http://127.0.0.1:' + server.httpServer.address().port;
const browser = await puppeteer.launch({ headless: true });
const errors = [];

async function check(prefix, width, height, theme) {
  const page = await browser.newPage();
  const path = prefix + '/products/studio/';
  page.setDefaultTimeout(6000);
  await page.setCacheEnabled(false);
  page.on('pageerror', err => errors.push(err.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.setRequestInterception(true);
  page.on('request', r => r.url().startsWith(site + '/') ? r.continue() : r.respond({
    status: 200, contentType: 'application/json', body: '{}', headers: { 'access-control-allow-origin': '*' },
  }));
  await page.setViewport({ width, height });
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.evaluateOnNewDocument(theme => {
    localStorage.setItem('datus-home-theme', theme);
    localStorage.setItem('datus_website_cookie_consent', JSON.stringify({
      version: '2026-10-15', necessary: true, analytics: false, savedAt: Date.now(),
    }));
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async text => {
      if (window.denyCopy) throw new Error('Denied');
      window.savedQuestion = text;
    } } });
  }, theme);
  const campaign = '?utm_source=example&utm_medium=referral&utm_campaign=sample';
  const response = await page.goto(site + path + campaign);
  assert.equal(response.status(), 200);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => document.querySelector('.st-prompt a')?.href.includes('utm_campaign=sample'));
  assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), theme);
  const hrefs = await page.$$eval('main a', links => links.map(a => a.href));
  const studios = hrefs.map(h => new URL(h)).filter(u => u.hostname === 'studio.datus.ai');
  assert.deepEqual(studios.map(u => u.searchParams.get('utm_content')),
    ['studio_hero_signup', 'studio_flight_project', 'studio_closing_signup'].map(t => prefix ? 'zh_' + t : t));
  for (const link of studios) {
    for (const [key, value] of new URLSearchParams(campaign)) assert.equal(link.searchParams.get(key), value);
  }
  assert.equal(hrefs.filter(h => h === site + prefix + '/book-a-demo/').length, 2);
  assert.ok(hrefs.includes(site + prefix + '/products/enterprise/#contact'));

  for (const outbound of [true, false]) {
    await page.click('.st-toggle button:' + (outbound ? 'first' : 'last') + '-child');
    const minutes = await page.$$eval('.st-routes strong', rows => rows.map(x => parseInt(x.textContent)));
    assert.deepEqual(minutes, outbound ? [18, 12, 6] : [4, 2, 12]);
    assert.equal(await page.$eval('.st-summary strong', e => parseInt(e.textContent)), outbound ? 12 : 6);
    const routes = await page.$$eval('.st-routes span', rows => rows.map(x => x.textContent));
    assert.ok(routes.every(route => outbound ? route.startsWith('ATL') : route.endsWith('ATL')));
  }
  if (width >= 1366) {
    assert.ok(await page.$eval('.st-hero', section => section.getBoundingClientRect().bottom <= innerHeight));
  }
  await page.click('.st-proof a');
  await page.waitForFunction(() => location.hash === '#flight-project');
  await page.waitForFunction(() => document.getElementById('flight-start').getBoundingClientRect().top >=
    document.querySelector('header').getBoundingClientRect().bottom);
  await page.click('.st-prompt button');
  assert.equal(await page.evaluate(() => window.savedQuestion), await page.$eval('.st-prompt p', e => e.textContent));
  await page.evaluate(() => { window.denyCopy = true; });
  await page.click('.st-prompt button');
  await page.waitForSelector('.st-prompt [role=alert]');
  for (const n of [1, 2, 3, 0]) {
    await page.click('.st-tour li:nth-child(' + (n + 1) + ') button');
    await page.waitForSelector('.pi-viewport [data-tour-step="' + n + '"]');
    const fits = await page.evaluate(() => {
      const top = document.querySelector('header').getBoundingClientRect().height;
      return [...document.querySelectorAll('.st-block')].every(section =>
        section.scrollWidth <= innerWidth + 1 && (innerWidth < 1366 || section.offsetHeight + top <= innerHeight));
    });
    assert.ok(fits, path + ' at ' + width + 'px, step ' + n);
  }
  await page.click('.pi-preview-actions button');
  await page.waitForSelector('.pi-dialog[open]');
  await page.keyboard.press('Escape');
  await page.waitForSelector('.pi-dialog[open]', { hidden: true });
  await page.close();
}

try {
  for (const prefix of ['', '/zh']) {
    const html = await (await fetch(site + prefix + '/solutions/ontology/')).text();
    assert.ok(html.includes('href="' + prefix + '/products/studio/#flight-project"'));
    for (const [width, height] of [[1366, 768], [1440, 900], [390, 844], [320, 680]]) {
      for (const theme of ['light', 'dark']) await check(prefix, width, height, theme);
    }
  }
  assert.deepEqual(errors, []);
  console.log('PASS Studio flight example, prompt, tour, links and layouts in both languages and themes');
} finally {
  await browser.close();
  await server.close();
}
