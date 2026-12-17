import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
import { build } from 'esbuild';
import puppeteer from 'puppeteer';
import { newsletterFormHtml } from '../src/modules/newsletter/form.mjs';
import { BUTTONDOWN_FORM_ACTION } from '../src/config/buttondown.mjs';

const base = process.env.DATUS_PREVIEW_URL || 'http://127.0.0.1:4289';
assert(/^http:\/\/127\.0\.0\.1:\d+$/.test(base), 'Use a local preview.');
const bundle = await build({
  stdin: { contents: 'import * as newsletter from "./src/modules/newsletter/client"; window.newsletter = newsletter;', resolveDir: process.cwd() },
  bundle: true, format: 'iife', write: false,
});
const script = bundle.outputFiles[0].text;
const output = 'output/newsletter-review';
await mkdir(output, { recursive: true });
const browser = await puppeteer.launch({
  headless: true,
  executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || puppeteer.executablePath(),
});
let checks = 0;

try {
  // Never contact the live Buttondown receiver: intercept every fixture request.
  for (const host of ['datus.ai', 'www.datus.ai', 'localhost', 'preview.datus.ai', 'datus.ai.example.test']) {
    for (const choice of ['accepted', 'denied', 'unset', 'expired']) {
      const context = await browser.createBrowserContext();
      const page = await context.newPage();
      await page.setRequestInterception(true);
      page.on('request', request => request.respond({ status: 200, contentType: 'text/html', body: '<!doctype html><html><head></head><body></body></html>' }));
      await page.goto(`https://${host}/newsletter/?email=private@example.invalid`);
      await page.setContent(`<head><link rel="canonical" href="https://datus.ai/newsletter/"></head><body>${newsletterFormHtml({ placement: 'newsletter_page' })}</body>`);
      await page.addScriptTag({ content: script });
      await page.evaluate(choice => {
        window.events = [];
        window.gtag = (...args) => window.events.push(args);
        if (choice !== 'unset') localStorage.setItem('datus_website_cookie_consent', JSON.stringify({ necessary: true, analytics: choice !== 'denied', version: '2026-10-15', savedAt: Date.now() - (choice === 'expired' ? 181 * 86400000 : 0) }));
        window.newsletter.bindNewsletterForms();
        window.newsletter.bindNewsletterForms(); // React StrictMode must not double-bind.
        document.querySelector('form').addEventListener('submit', event => event.preventDefault());
      }, choice);
      await page.click('button[type=submit]');
      assert.equal(await page.evaluate(() => window.events.length), 0, 'Invalid input must not count.');
      await page.type('input[type=email]', 'test-only@example.invalid');
      const result = await page.evaluate(() => {
        document.querySelector('form').requestSubmit();
        return { events: window.events, fields: [...new FormData(document.querySelector('form'))], sessionKeys: Object.keys(sessionStorage) };
      });
      const expected = ['datus.ai', 'www.datus.ai'].includes(host) && choice === 'accepted';
      assert.equal(result.events.length, expected ? 1 : 0);
      assert(!JSON.stringify(result.events).includes('@'));
      assert(!JSON.stringify(result.events).includes('generate_lead'));
      assert(!JSON.stringify(result.events).includes('sign_up'));
      if (expected) assert.equal(result.events[0][1], 'newsletter_form_submit');
      const fields = new Map(result.fields);
      assert.equal(fields.get('email'), 'test-only@example.invalid');
      assert.equal(fields.get('metadata__source_page'), '/newsletter/');
      assert.equal(fields.get('metadata__website_newsletter_opt_in'), 'true');
      assert.equal(fields.get('metadata__request_type'), 'newsletter');
      assert.equal(fields.get('metadata__signup_source'), 'datus_website');
      assert.equal(fields.get('metadata__notice_version'), '2026-12-14');
      assert.equal(fields.get('metadata__lang'), 'english');
      assert.deepEqual(result.sessionKeys, [], 'Newsletter must not add session storage.');
      assert.equal(await page.evaluate(() => {
        window['ga-disable-G-EPVCH78EZP'] = true;
        return window.newsletter.trackNewsletterSubmit('en', 'footer');
      }), false);
      for (const href of ['https://datus.ai/newsletter/?email=private@example.invalid', 'https://other.test/newsletter/', 'https://datus.ai/blog/person%40example.com/']) {
        assert.equal(await page.evaluate(href => {
          document.querySelector('link[rel=canonical]').href = href;
          return window.newsletter.newsletterSourcePage();
        }, href), 'website');
      }
      await context.close();
      checks++;
    }
  }

  // Native submissions work with and without JS. The provider owns its response.
  for (const locale of ['en', 'zh']) for (const js of [false, true]) {
    const context = await browser.createBrowserContext();
    const page = await context.newPage();
    let payload, endpoint;
    await page.setRequestInterception(true);
    page.on('request', request => {
      if (request.method() === 'POST') {
        payload = new URLSearchParams(request.postData()); endpoint = request.url();
        return request.respond({ status: 200, contentType: 'text/html', body: '<h1>Mock provider confirmation page</h1>' });
      }
      return request.respond({ status: 200, contentType: 'text/html', body: '<html><body></body></html>' });
    });
    await page.goto('https://datus.ai/newsletter/');
    await page.setContent(newsletterFormHtml({ locale, placement: 'newsletter_page' }));
    await page.evaluate(locale => Object.defineProperty(navigator, 'language', {
      value: locale === 'zh' ? 'en-US' : 'zh-CN', configurable: true,
    }), locale);
    if (js) { await page.addScriptTag({ content: script }); await page.evaluate(() => window.newsletter.bindNewsletterForms()); }
    else await page.setJavaScriptEnabled(false);
    await page.type('[type=email]', 'test-only@example.invalid');
    await Promise.all([page.waitForNavigation({ waitUntil: 'domcontentloaded' }), page.click('[type=submit]')]);
    assert.equal(endpoint, BUTTONDOWN_FORM_ACTION);
    assert.equal(payload.get('email'), 'test-only@example.invalid');
    assert.equal(payload.get('metadata__locale'), locale);
    assert.equal(payload.get('metadata__lang'), locale === 'zh' ? 'chinese' : 'english');
    assert.equal(payload.get('embed'), '1');
    assert(![...payload.keys()].some(key => /api.?key|token|password/i.test(key)));
    assert.equal(await page.$eval('h1', element => element.textContent), 'Mock provider confirmation page');
    await context.close();
    checks++;
  }

  const page = await browser.newPage();
  const errors = [], external = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (/hydration|did not match|hydrating/i.test(message.text())) errors.push(message.text()); });
  await page.setRequestInterception(true);
  page.on('request', request => {
    if (new URL(request.url()).origin === base) return request.continue();
    external.push(request.url()); return request.abort();
  });
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.evaluateOnNewDocument(() => localStorage.setItem('datus_website_cookie_consent', JSON.stringify({ necessary: true, analytics: false, version: '2026-10-15', savedAt: Date.now() })));
  for (const locale of ['en', 'zh']) for (const theme of ['light', 'dark']) {
    for (const viewport of [{ width: 1440, height: 900 }, { width: 1366, height: 768 }, { width: 390, height: 844 }, { width: 768, height: 1024 }]) {
      await page.setViewport(viewport);
      const themeInitializer = await page.evaluateOnNewDocument(theme => localStorage.setItem('datus-home-theme', theme), theme);
      await page.goto(base + (locale === 'zh' ? '/zh' : '') + '/newsletter/', { waitUntil: 'networkidle0' });
      await page.removeScriptToEvaluateOnNewDocument(themeInitializer.identifier);
      const result = await page.evaluate(() => ({
        theme: document.documentElement.dataset.theme,
        width: document.documentElement.scrollWidth,
        viewport: innerWidth,
        hero: document.querySelector('.newsletter-hero').getBoundingClientRect().height,
        forms: [...document.querySelectorAll('[data-newsletter-form]')].map(form => ({ action: form.action, language: form.elements.namedItem('metadata__lang').value, labels: [...form.querySelectorAll('label')].map(label => label.textContent) })),
        privacy: document.querySelector('.newsletter-signup a').getAttribute('href'),
        fields: [...document.querySelectorAll('.newsletter-signup input:not([type=hidden])')].map(input => input.name),
      }));
      assert(result.width <= result.viewport + 1, JSON.stringify(result));
      assert.equal(result.theme, theme);
      if (viewport.width > 1000) assert(result.hero < viewport.height - 120, JSON.stringify(result));
      assert(result.forms.every(form => form.action === BUTTONDOWN_FORM_ACTION));
      assert(result.forms.every(form => form.language === (locale === 'zh' ? 'chinese' : 'english')));
      // The approved Privacy Statement remains English-only in this repository.
      assert.equal(result.privacy, '/policies/privacy/');
      assert.equal(result.forms.length, 1, 'Do not repeat the signup band on its own page.');
      assert.deepEqual(result.fields, ['email']);
      if (viewport.width !== 1366) await page.screenshot({ path: `${output}/newsletter-${locale}-${theme}-${viewport.width}.png`, fullPage: true });
      checks++;
    }
  }

  for (const route of ['/', '/zh/', '/solutions/semantic-layer/', '/zh/solutions/semantic-layer/', '/blog/']) {
    await page.setViewport({ width: 1366, height: 768 });
    await page.goto(base + route, { waitUntil: 'networkidle0' });
    assert(await page.$('.newsletter-footer [data-newsletter-form]'), route);
    assert.equal(await page.$eval('.newsletter-footer form', form => form.action), BUTTONDOWN_FORM_ACTION);
    assert.equal(await page.$eval('.newsletter-footer [name="metadata__lang"]', input => input.value), route.startsWith('/zh/') ? 'chinese' : 'english');
    const height = await page.$eval('.newsletter-footer', element => element.getBoundingClientRect().height);
    assert(height < 190, 'Footer signup must remain compact.');
    assert(await page.$('footer .newsletter-footer'), 'Signup belongs inside the footer.');
    if (route === '/') { await page.$eval('.newsletter-footer', element => element.scrollIntoView({ block: 'center' })); await page.screenshot({ path: `${output}/home-footer.png` }); }
    if (route === '/blog/') assert(await page.$('script[src="/assets/newsletter-forms.js"]'));
    checks++;
  }
  assert(!external.some(url => /buttondown\.com/.test(url)), 'Rendering must not contact Buttondown.');
  assert.deepEqual(errors, []);

  for (const locale of ['en', 'zh']) {
    const prefix = locale === 'zh' ? '/zh' : '';
    const html = await readFile(`dist${prefix}/newsletter/index.html`, 'utf8');
    assert(html.includes('<h1'));
    assert(html.includes(locale === 'zh' ? '行业洞察' : 'Industry insights'));
    assert(html.includes(`https://datus.ai${prefix}/newsletter/`));
    assert.equal((html.match(/rel="canonical"/g) || []).length, 1);
    assert(html.includes('hreflang="en"') && html.includes('hreflang="zh-Hans"') && html.includes('hreflang="x-default"'));
    assert(html.includes(`name="metadata__lang" value="${locale === 'zh' ? 'chinese' : 'english'}"`));
    assert(!html.includes('semantic-layer-evaluation-kit'));
    assert(!html.includes('/subscribe/received/'));
    checks++;
  }
  console.log(`PASS ${checks} checks: native Buttondown form, no-JS submission, consent and preview isolation, no email in analytics, canonical source metadata, bilingual SSR, desktop/mobile and both themes. All provider requests were mocked; no real emails sent.`);
} finally {
  await browser.close();
}
