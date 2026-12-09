import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import puppeteer from 'puppeteer';

const base = process.env.DATUS_PREVIEW_URL || 'http://127.0.0.1:4173';
const output = process.env.DATUS_QA_DIR || '/tmp/datus-financial-qa';
mkdirSync(output, { recursive: true });
const browser = await puppeteer.launch({ executablePath: process.env.PUPPETEER_EXECUTABLE_PATH, headless: true, args: [] });
const results = [], errors = [], analyticsRequests = [];
const digits = value => value.replace(/[^\d-]/g, '');
try {
  for (const locale of ['en', 'zh']) for (const [width, height] of [[1366, 768], [1440, 900], [1920, 1080], [1024, 768], [768, 1024], [390, 844], [360, 800]]) for (const theme of ['light', 'dark']) {
    const context = await browser.createBrowserContext(), page = await context.newPage();
    page.on('pageerror', error => errors.push({ locale, width, theme, message: error.message }));
    page.on('request', request => { if (/google-analytics|googletagmanager/.test(request.url())) analyticsRequests.push(request.url()); });
    await page.setViewport({ width, height });
    await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    await page.evaluateOnNewDocument(value => localStorage.setItem('datus-home-theme', value), theme);
    const path = `${locale === 'zh' ? '/zh' : ''}/solutions/financial-services-analytics/`;
    const raw = await (await fetch(base + path)).text();
    for (const text of locale === 'zh' ? ['AI 支付分析，沿结算差额找到依据。', '同一币种下，哪些商户需要关注？', '分享结果时，也保留指标定义。'] : ['AI payment analytics. Follow the settlement difference.', 'Which merchants need attention in the same currency?', 'Share a review with the definition attached.']) assert(raw.includes(text));
    assert.equal((await page.goto(base + path, { waitUntil: 'networkidle0' })).status(), 200);
    await page.waitForFunction(value => document.documentElement.dataset.theme === value, {}, theme);
    const reject = await page.$('.cookie-ui__banner:not([hidden]) [data-reject]'); if (reject) await reject.click();
    const click = async selector => { await page.$eval(selector, node => node.scrollIntoView({ block: 'center', behavior: 'instant' })); await page.click(selector); };
    const amount = async selector => digits(await page.$eval(selector, node => node.textContent));
    assert.equal(await page.$eval('html', node => node.lang), locale === 'zh' ? 'zh-CN' : 'en-US');
    assert.equal(await page.$$eval('h1', nodes => nodes.length), 1);
    assert((await page.$eval('.fin-filters label:first-child select', node => node.getBoundingClientRect().width)) >= 65, 'Currency code must fit beside the native selector arrow');
    assert.equal(await amount('[data-fin-expected]'), '93000');
    assert.equal(await amount('[data-fin-paid]'), '90000');
    assert.equal(await amount('[data-fin-difference]'), '3000');
    await page.select('.fin-filters label:nth-child(2) select', 'NLT');
    assert.equal(await amount('[data-fin-expected]'), '46000');
    assert.equal(await amount('[data-fin-difference]'), '1000');
    await page.select('.fin-filters label:first-child select', 'EUR');
    assert.equal(await page.$eval('.fin-filters label:nth-child(2) select', node => node.value), 'CNL');
    assert.equal(await amount('[data-fin-expected]'), '38200');
    assert.equal(await amount('[data-fin-difference]'), '0');
    assert((await page.$eval('[data-fin-expected]', node => node.textContent)).includes('€'));
    await page.select('.fin-filters label:first-child select', 'USD');
    const panelHeights = [];
    for (let index = 0; index < 3; index++) {
      await click(`#fin-tab-${index}`);
      assert.equal(await page.$eval(`#fin-panel-${index}`, node => node.hidden), false);
      assert.equal(await page.$$eval('.fin-work-panel:not([hidden])', nodes => nodes.length), 1);
      panelHeights.push(await page.$eval('#payment-example', node => node.getBoundingClientRect().height));
    }
    assert.equal(await amount('[data-fin-report-difference]'), '4000');
    await click('#fin-tab-1');
    assert.equal(await page.$$eval('.fin-merchant-table tbody tr', nodes => nodes.length), 2);
    await click('.fin-merchant-table tbody tr:nth-child(2) button');
    assert.equal(await page.$eval('.fin-filters label:nth-child(2) select', node => node.value), 'NLT');
    await click('#fin-tab-2'); await page.focus('#fin-tab-2'); await page.keyboard.press('ArrowRight');
    await page.waitForFunction(() => document.querySelector('#fin-tab-0')?.getAttribute('aria-selected') === 'true');
    await page.select('.fin-filters label:first-child select', 'EUR');
    await click('#fin-tab-2'); assert.equal(await amount('[data-fin-report-difference]'), '0');
    await page.select('.fin-filters label:first-child select', 'USD');
    await click('#fin-tab-0');
    assert.equal(await amount('[data-fin-cutoff-difference]'), '3000');
    await click('.fin-cutoff-controls button:nth-child(2)');
    await page.waitForFunction(() => document.querySelector('[data-fin-cutoff-difference]')?.textContent?.replace(/[^\d]/g, '') === '0');
    await click('.fin-cutoff-controls button:first-child');
    assert.equal(await amount('[data-fin-cutoff-difference]'), '3000');
    const checks = await page.evaluate(() => {
      const available = innerHeight - document.querySelector('.site-nav').getBoundingClientRect().height - 12;
      const ids = [...document.querySelectorAll('[id]')].map(node => node.id);
      return {
        overflow: document.documentElement.scrollWidth > innerWidth,
        duplicateIds: ids.filter((value, index) => ids.indexOf(value) !== index),
        sectionHeights: [...document.querySelectorAll('main>section')].map(node => ({ title: node.querySelector('h1,h2')?.textContent, height: Math.round(node.getBoundingClientRect().height), available })),
        internalLinks: [...document.querySelectorAll('main a[href^="/"]')].map(node => node.getAttribute('href')),
        schemas: [...document.querySelectorAll('script[type="application/ld+json"]')].map(node => JSON.parse(node.textContent)),
      };
    });
    assert(!checks.overflow, `${locale}/${width}/${theme} overflow`);
    assert.equal(checks.duplicateIds.length, 0, JSON.stringify(checks.duplicateIds));
    if (locale === 'zh') assert(checks.internalLinks.every(link => link.startsWith('/zh/') || link.startsWith('/blog/')));
    if (width >= 1366) {
      const tooTall = checks.sectionHeights.filter(section => section.height > section.available);
      assert.equal(tooTall.length, 0, JSON.stringify({ locale, width, theme, tooTall }));
      assert(Math.max(...panelHeights) <= height - 100, JSON.stringify({ locale, width, theme, panelHeights }));
    }
    const graph = checks.schemas.find(schema => schema['@graph'])?.['@graph'];
    assert(graph?.some(entity => entity.name === 'Datus Agent'));
    assert(graph?.some(entity => entity.name === 'DOSI'));
    if ((width === 1440 || width === 390) && theme === 'light') {
      await page.evaluate(() => window.scrollTo(0, 0)); await page.screenshot({ path: `${output}/hero-${locale}-${width}.png` });
      for (const [key, selector] of [['workflow', '#payment-example'], ['cutoff', '.fin-cutoff-layout'], ['architecture', '.fin-architecture'], ['access', '.fin-access-flow']]) {
        await page.$eval(selector, node => { const section = node.closest('section'); window.scrollTo({ top: scrollY + section.getBoundingClientRect().top - document.querySelector('.site-nav').getBoundingClientRect().height, behavior: 'instant' }); });
        await page.screenshot({ path: `${output}/${key}-${locale}-${width}.png` });
      }
    }
    if (width === 1440 && theme === 'dark') {
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: `${output}/hero-${locale}-${width}-dark.png` });
    }
    results.push({ locale, width, height, theme, panelHeights, ...checks, schemas: undefined });
    await context.close(); console.log('Passed', locale, width, theme);
  }
  const page = await browser.newPage(), sitemap = await (await fetch(base + '/sitemap-pages.xml')).text();
  for (const prefix of ['', '/zh']) {
    const path = `${prefix}/solutions/financial-services-analytics/`;
    const raw = await (await fetch(base + path)).text();
    assert(raw.includes(`rel="canonical" href="https://datus.ai${path}"`));
    assert(raw.includes('hreflang="en"') && raw.includes('hreflang="zh-Hans"') && raw.includes('hreflang="x-default"'));
    assert(sitemap.includes('https://datus.ai' + path));
    await page.goto(base + path, { waitUntil: 'networkidle0' });
    const reject = await page.$('.cookie-ui__banner:not([hidden]) [data-reject]'); if (reject) await reject.click();
    await page.click('.fin-hero .btn-primary');
    await page.waitForFunction(path => location.pathname === path, {}, prefix + '/book-a-demo/'); assert(await page.$('form'));
  }
  assert.equal(errors.length, 0, JSON.stringify(errors)); assert.equal(analyticsRequests.length, 0);
  writeFileSync(`${output}/results.json`, JSON.stringify({ results, errors, analyticsRequests }, null, 2));
  console.log(`PASS ${results.length} locale/theme/device cases, merchant/currency scope, cutoff comparison, keyboard tabs, SSR copy, metadata, schema and demo navigation.`);
} finally { await browser.close(); }
