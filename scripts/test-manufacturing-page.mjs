import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import puppeteer from 'puppeteer';

const base = process.env.DATUS_PREVIEW_URL || 'http://127.0.0.1:4173';
const output = process.env.DATUS_QA_DIR || '/tmp/datus-manufacturing-qa';
mkdirSync(output, { recursive: true });
const browser = await puppeteer.launch({ executablePath: process.env.PUPPETEER_EXECUTABLE_PATH, headless: true, args: [] });
const results = [], pageErrors = [], analyticsRequests = [];
const sizes = [[1366, 768], [1440, 900], [1920, 1080], [1024, 768], [768, 1024], [390, 844], [360, 800]];
try {
  for (const locale of ['en', 'zh']) for (const [width, height] of sizes) for (const theme of ['light', 'dark']) {
    const context = await browser.createBrowserContext(), page = await context.newPage();
    page.on('pageerror', error => pageErrors.push({ locale, width, theme, message: error.message }));
    page.on('request', request => { if (/google-analytics|googletagmanager/.test(request.url())) analyticsRequests.push(request.url()); });
    await page.setViewport({ width, height });
    await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    await page.evaluateOnNewDocument(value => { localStorage.setItem('datus-home-theme', value); }, theme);
    const path = `${locale === 'zh' ? '/zh' : ''}/solutions/manufacturing-analytics/`;
    const click = async selector => {
      await page.$eval(selector, node => node.scrollIntoView({ block: 'center', behavior: 'instant' }));
      await page.click(selector);
    };
    const raw = await (await fetch(base + path)).text();
    assert(raw.includes(locale === 'zh' ? '制造业分析，让交付答案有据可查。' : 'Manufacturing analytics. Answers you can inspect.'));
    assert(raw.includes('M-1043'));
    assert(raw.includes(locale === 'zh' ? 'M-1043 周围发生了什么？' : 'What was happening around order M-1043?'));
    assert(raw.includes(locale === 'zh' ? '按同一交付口径汇总本周表现。' : 'Summarize this week using the same delivery definition.'));
    assert(raw.includes('https://datus.ai' + path));
    assert.equal((await page.goto(base + path, { waitUntil: 'networkidle0' })).status(), 200);
    await page.waitForFunction(value => document.documentElement.dataset.theme === value, {}, theme);
    const reject = await page.$('.cookie-ui__banner:not([hidden]) [data-reject]');
    if (reject) await reject.click();
    assert.equal(await page.$eval('html', node => node.lang), locale === 'zh' ? 'zh-CN' : 'en-US');
    assert.equal(await page.$$eval('h1', nodes => nodes.length), 1);
    assert.equal(await page.$eval('[data-delivery-rate]', node => node.textContent), '60%');
    await click('.mfg-rule-toggle button:nth-child(2)');
    await page.waitForFunction(() => document.querySelector('[data-delivery-rate]')?.textContent === '70%');
    assert.equal(await page.$eval('[data-delivery-count]', node => node.textContent.replace(/\s/g, '')), '7/10');
    await click('.mfg-rule-toggle button:first-child');
    await page.waitForFunction(() => document.querySelector('[data-delivery-rate]')?.textContent === '60%');
    const panelHeights = [];
    for (let index = 0; index < 3; index++) {
      await click(`#mfg-work-tab-${index}`);
      assert.equal(await page.$eval(`#mfg-work-tab-${index}`, node => node.getAttribute('aria-selected')), 'true');
      panelHeights.push(await page.$eval('#manufacturing-example', node => node.getBoundingClientRect().height));
    }
    await page.focus('#mfg-work-tab-2');
    await page.keyboard.press('ArrowRight');
    await page.waitForFunction(() => document.querySelector('#mfg-work-tab-0')?.getAttribute('aria-selected') === 'true');
    for (const id of ['M-1046', 'M-1048', 'M-1050', 'M-1043']) {
      const selector = `.mfg-order-picks button:nth-child(${['M-1043', 'M-1046', 'M-1048', 'M-1050'].indexOf(id) + 1})`;
      await click(selector);
      assert.equal(await page.$eval('.mfg-order-title>strong', node => node.textContent), id);
      const answer = await page.$eval('.mfg-agent-answer p', node => node.textContent);
      assert(answer.length > 25);
      if (id === 'M-1048' || id === 'M-1050') assert(answer.includes(locale === 'zh' ? '仍未完成' : 'Still open'));
    }
    const checks = await page.evaluate(() => {
      const nav = document.querySelector('.site-nav');
      const available = innerHeight - (nav?.getBoundingClientRect().height || 88) - 12;
      return {
        overflow: document.documentElement.scrollWidth > innerWidth,
        sectionHeights: [...document.querySelectorAll('main>section')].map(node => ({ title: node.querySelector('h1,h2')?.textContent, height: Math.round(node.getBoundingClientRect().height), available })),
        brokenImages: [...document.images].filter(image => !image.complete || image.naturalWidth === 0).filter(image => image.loading !== 'lazy').map(image => image.src),
        internalLinks: [...document.querySelectorAll('main a[href^="/"]')].map(node => node.getAttribute('href')),
        schemas: [...document.querySelectorAll('script[type="application/ld+json"]')].map(node => JSON.parse(node.textContent)),
      };
    });
    assert(!checks.overflow, `${locale}/${width}/${theme} page overflow`);
    assert.equal(checks.brokenImages.length, 0, JSON.stringify(checks.brokenImages));
    if (locale === 'zh') assert(checks.internalLinks.every(link => link.startsWith('/zh/') || link.startsWith('/blog/')), JSON.stringify(checks.internalLinks));
    const graph = checks.schemas.find(schema => schema['@graph'])?.['@graph'];
    assert(graph?.some(entity => entity.name === 'Datus Agent'));
    assert(graph?.some(entity => entity.name === 'DOSI'));
    if (width >= 1366) {
      const tooTall = checks.sectionHeights.filter(section => section.height > section.available);
      assert.equal(tooTall.length, 0, JSON.stringify({ locale, width, theme, tooTall }));
      assert(Math.max(...panelHeights) <= height - 100, `${locale}/${width}/${theme} workflow section needs vertical scrolling`);
    }
    if ((width === 1440 || width === 390) && theme === 'light') {
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: `${output}/hero-${locale}-${width}.png` });
      for (const [key, selector] of [['workflow', '#manufacturing-example'], ['definition', '.mfg-rule-layout'], ['architecture', '.mfg-architecture']]) {
        await page.$eval(selector, node => {
          const section = node.closest('section');
          const nav = document.querySelector('.site-nav');
          window.scrollTo({ top: scrollY + section.getBoundingClientRect().top - (nav?.getBoundingClientRect().height || 88), behavior: 'instant' });
        });
        await page.screenshot({ path: `${output}/${key}-${locale}-${width}.png` });
      }
    }
    if (width === 1440 && theme === 'dark') {
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: `${output}/hero-${locale}-${width}-dark.png` });
    }
    results.push({ locale, width, height, theme, panelHeights, ...checks, schemas: undefined });
    await context.close();
    console.log('Passed', locale, width, theme);
  }
  const page = await browser.newPage();
  const sitemap = await (await fetch(base + '/sitemap-pages.xml')).text();
  for (const prefix of ['', '/zh']) {
    const path = `${prefix}/solutions/manufacturing-analytics/`;
    const html = await (await fetch(base + path)).text();
    assert(html.includes(`rel="canonical" href="https://datus.ai${path}"`));
    assert(html.includes('hreflang="en"') && html.includes('hreflang="zh-Hans"') && html.includes('hreflang="x-default"'));
    assert(sitemap.includes('https://datus.ai' + path));
    for (const route of ['/', '/blog/']) {
      const body = await (await fetch(base + (route === '/blog/' ? route : prefix + route))).text();
      assert(body.includes(route === '/blog/' ? '/solutions/manufacturing-analytics/' : path));
    }
  }
  for (const prefix of ['', '/zh']) {
    await page.goto(base + prefix + '/solutions/manufacturing-analytics/', { waitUntil: 'networkidle0' });
    const reject = await page.$('.cookie-ui__banner:not([hidden]) [data-reject]');
    if (reject) await reject.click();
    await page.click('.mfg-hero .btn-primary');
    await page.waitForFunction(value => location.pathname === value, {}, prefix + '/book-a-demo/');
    assert(await page.$('form'));
  }
  assert.equal(pageErrors.length, 0, JSON.stringify(pageErrors));
  assert.equal(analyticsRequests.length, 0, 'Local previews must not request the GA SDK');
  writeFileSync(`${output}/results.json`, JSON.stringify({ results, pageErrors, analyticsRequests }, null, 2));
  console.log(`PASS ${results.length} layout/locale/theme cases, definition comparison, order inspection, keyboard tabs, SSR, schema, links, sitemap and demo navigation.`);
} finally {
  await browser.close();
}
