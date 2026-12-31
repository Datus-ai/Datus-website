import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { mkdirSync } from 'node:fs';
import { preview } from 'vite';
import puppeteer from 'puppeteer';

const server = await preview({ preview: { host: '127.0.0.1', port: 0, allowedHosts: ['datus.ai'] } });
const base = `http://datus.ai:${server.httpServer.address().port}`;
const browser = await puppeteer.launch({ headless: true, args: ['--host-resolver-rules=MAP datus.ai 127.0.0.1', '--no-proxy-server'] });
const errors = [];
let checks = 0;
const shots = '/tmp/datus-converter-handoff';
mkdirSync(shots, { recursive: true });
const consentKey = 'datus_website_cookie_consent';
const choice = (analytics) => ({ necessary: true, analytics, version: '2026-10-15', savedAt: Date.now() });
const events = (page) => page.evaluate(() => window.converterEvents);
const entry = (id) => ({ id, label: id, available: true, options: [], limitations: [] });
const limits = { input_bytes: 1048576, input_files: 50 };
const catalogs = {
  targets: { limits, targets: ['omni', 'dbt', 'cube', 'microsoft', 'snowflake'].map(entry) },
  sources: { limits, sources: ['cube', 'omni', 'dbt', 'microsoft'].map(entry) },
};

async function click(page, selector) {
  await page.$eval(selector, (el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await page.click(selector);
}

async function open({ locale = '', direction = 'import', status = 'success', accepted = true, width = 1440, theme = 'light', mode = 'normal' } = {}) {
  const page = await browser.newPage();
  page.setDefaultTimeout(12000);
  await page.setViewport({ width, height: 1000 });
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.evaluateOnNewDocument((saved, theme, fastTimeout) => {
    localStorage.setItem('datus-home-theme', theme);
    if (saved) localStorage.setItem('datus_website_cookie_consent', JSON.stringify(saved));
    window.converterEvents = [];
    window.downloadRequests = 0;
    const click = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function () {
      if (this.hasAttribute('download')) { window.downloadRequests++; return; }
      return click.call(this);
    };
    if (fastTimeout) {
      const timer = window.setTimeout.bind(window);
      window.setTimeout = (fn, delay, ...args) => timer(fn, delay === 45000 ? 80 : delay, ...args);
    }
  }, accepted === null ? null : choice(accepted), theme, mode === 'timeout');
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error' && /hydration|hydrating|Minified React error/.test(message.text())) errors.push(message.text());
  });
  let pending;
  let posts = 0;
  const respond = (request, data, statusCode = 200) => request.respond({
    status: statusCode,
    contentType: 'application/json',
    headers: { 'access-control-allow-origin': '*' },
    body: JSON.stringify({ success: statusCode === 200, data }),
  });
  const result = (request) => {
    const body = JSON.parse(request.postData());
    return {
      target: mode === 'invalid' ? 'wrong-target' : request.url().endsWith('/import') ? 'ossie' : body.target,
      status,
      issues: status === 'success' ? [] : [{ code: 'unknown_dataset', stage: 'input', remedy: status === 'partial' ? 'PRIVATE_API_REMEDY' : null, message: 'PRIVATE_SQL_AND_MODEL_NAME', severity: status === 'blocked' ? 'error' : 'warning' }],
      artifacts: status === 'blocked' || mode === 'empty' ? [] : [{ path: 'PRIVATE_CUSTOMER/model.yml', content: '# PRIVATE_FINANCE_DEFINITION\nname: example\nmetrics:\n  - name: mock_net_sales\n', format: 'yaml' }],
    };
  };
  await page.setRequestInterception(true);
  page.on('request', async (request) => {
    const url = request.url();
    if (request.method() === 'OPTIONS') return request.respond({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET, POST, OPTIONS', 'access-control-allow-headers': 'Content-Type' } });
    if (url.includes('/api/public/semantic-converter/')) {
      const method = url.split('/').pop();
      if (method === 'targets' || method === 'sources') return respond(request, catalogs[method]);
      posts++;
      if (mode === 'hold' || mode === 'timeout') { pending = request; return; }
      if (mode === 'error') return respond(request, null, 503);
      return respond(request, result(request));
    }
    if (url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:')) return request.continue();
    if (url.includes('api.github.com')) return request.respond({ status: 200, contentType: 'application/json', body: '{"stargazers_count":1200}' });
    // No live analytics, converter requests or third-party interactions.
    return request.respond({ status: 200, contentType: 'application/javascript', body: '' });
  });
  const path = direction === 'import' ? 'cube-to-ossie' : 'ossie-to-dbt';
  await page.goto(`${base}${locale}/apache-ossie-converter/${path}/?PRIVATE_QUERY=PRIVATE_VALUE#PRIVATE_FRAGMENT`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.sc-source .monaco-editor .view-lines');
  await page.waitForFunction(() => document.querySelector('.sc-configuration .sc-primary')?.disabled === false);
  await page.evaluate(() => {
    window.gtag = (...args) => {
      if (args[0] === 'event' && args[1].startsWith('semantic_converter_')) window.converterEvents.push(args);
    };
  });
  assert.equal((await events(page)).length, 0, 'Viewing a prefilled example is not a conversion');
  return {
    page, posts: () => posts,
    release: async () => {
      assert.ok(pending);
      await respond(pending, result(pending));
      pending = undefined;
    },
    close: async () => {
      if (pending && !pending.isInterceptResolutionHandled()) await pending.abort().catch(() => {});
      await page.close();
    },
  };
}

try {
  // Exercise the consent and redaction boundary without a real Google SDK.
  const bundle = await build({ stdin: { contents: 'import {createConverterMeasurement} from "./src/modules/semantic-converter/measurement"; window.makeMeasurement=createConverterMeasurement;', resolveDir: process.cwd() }, bundle: true, write: false, format: 'iife' });
  const unit = await browser.newPage();
  await unit.setRequestInterception(true);
  unit.on('request', (r) => r.respond({ status: 200, contentType: 'text/html', body: '<html><body></body></html>' }));
  await unit.goto('https://datus.ai/zh/apache-ossie-converter/cube-to-ossie/?PRIVATE_QUERY=PRIVATE_VALUE#PRIVATE_FRAGMENT');
  await unit.addScriptTag({ content: bundle.outputFiles[0].text });
  const privacy = await unit.evaluate((key) => {
    window.calls = []; window.gtag = (...args) => window.calls.push(args);
    const saved = (analytics, extra = {}) => localStorage.setItem(key, JSON.stringify({ necessary: true, analytics, version: '2026-10-15', savedAt: Date.now(), ...extra }));
    const run = () => { const m = window.makeMeasurement('import', 'microsoft', true); m.start(); m.result('success'); m.download(false); return m; };
    run(); saved(false); run(); saved(true, { savedAt: 0 }); run(); saved(true, { savedAt: Date.now() + 10000 }); run(); saved(true, { version: 'old' }); run(); localStorage.setItem(key, '{bad'); run();
    const denied = window.calls.length;
    saved(true);
    const m = window.makeMeasurement('import', 'microsoft', true);
    m.start(); m.start(); m.result('partial'); m.result('success'); m.download(true);
    const granted = window.calls.splice(0);
    const revoke = window.makeMeasurement('export', 'dbt', false); revoke.start(); saved(false); revoke.result('success'); revoke.download(false);
    const revoked = window.calls.splice(0);
    saved(true);
    window['ga-disable-G-EPVCH78EZP'] = true; run(); window['ga-disable-G-EPVCH78EZP'] = false;
    const disabled = window.calls.length;
    const descriptor = Object.getOwnPropertyDescriptor(window, 'localStorage');
    Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new Error('blocked'); } }); run();
    Object.defineProperty(window, 'localStorage', descriptor);
    const storageBlocked = window.calls.length;
    history.replaceState(null, '', '/zh/apache-ossie-converter/PRIVATE_ACCOUNT/?PRIVATE_OPTIONS#PRIVATE_HASH');
    const unknown = window.makeMeasurement('PRIVATE_DIRECTION', 'PRIVATE_FORMAT', false); unknown.start(); unknown.result('blocked'); unknown.download(false);
    const redacted = window.calls.splice(0);
    saved(false); const beforeChoice = run(); saved(true); beforeChoice.start(); beforeChoice.result('success');
    const replay = window.calls.length;
    window.gtag = () => { throw new Error('SDK unavailable'); }; run();
    window.gtag = undefined; run();
    return { denied, granted, revoked, disabled, storageBlocked, redacted, replay };
  }, consentKey);
  assert.equal(privacy.denied, 0); assert.equal(privacy.disabled, 0); assert.equal(privacy.storageBlocked, 0); assert.equal(privacy.replay, 0);
  assert.deepEqual(privacy.granted.map((r) => r[1]), ['semantic_converter_start', 'semantic_converter_result', 'semantic_converter_download']);
  assert.equal(privacy.granted[1][2].conversion_status, 'partial');
  assert.equal(privacy.granted[2][2].edited_output, true);
  assert.equal(privacy.revoked.length, 1);
  assert.equal(privacy.redacted.length, 2);
  assert.equal(privacy.redacted[0][2].target_format, 'other');
  assert.equal(privacy.redacted[0][2].page_path, '/zh/apache-ossie-converter/');
  assert.equal(privacy.redacted[0][2].direction, 'export');
  assert.ok(!JSON.stringify(privacy).includes('PRIVATE_'));
  checks += 14;
  await unit.close();

  for (const locale of ['', '/zh']) for (const direction of ['import', 'export']) for (const status of ['success', 'partial', 'blocked']) {
    const width = status === 'success' ? 1440 : status === 'partial' ? 768 : 375;
    const theme = locale ? 'dark' : 'light';
    const test = await open({ locale, direction, status, width, theme });
    const { page } = test;
    if (direction === 'import') {
      await click(page, '#run-converted-model > .sc-query-actions button');
      const setupUrl = new URL(await page.$eval('dialog[open] a.btn-primary', a => a.href));
      const setupText = await page.$eval('dialog[open] textarea', el => el.value);
      assert.equal(setupUrl.searchParams.get('prompt'), setupText);
      assert.ok(setupText.includes('DOSI') && !setupText.includes('mock_net_sales'));
      await page.keyboard.press('Escape');
      await click(page, '#run-converted-model > .sc-query-actions button:nth-child(2)');
      const claudeSetup = new URL(await page.$eval('dialog[open] a.btn-primary', a => a.href));
      assert.equal(claudeSetup.href.split('?')[0], 'claude://code/new');
      assert.equal(claudeSetup.searchParams.get('q'), setupText);
      await click(page, 'dialog[open] a[href="#converter"]');
    }
    await click(page, '.sc-configuration .sc-primary');
    await page.waitForSelector(`.sc-next-steps[data-result-state="${status}"]`);
    const handoff = '#run-converted-model';
    const launch = handoff + ' > .sc-query-actions button';
    if (direction === 'export') assert.equal(await page.$(handoff), null);
    else assert.equal(await page.$eval(launch, b => b.disabled), false);
    if (direction === 'import' && status === 'success') {
      await click(page, launch);
      const prompt = await page.$eval(handoff + ' textarea', el => el.value);
      assert.ok(prompt.includes('mock_net_sales') && prompt.includes('model.yml') && prompt.includes('dosi lineage view'));
      const launchUrl = new URL(await page.$eval(handoff + ' dialog a.btn-primary', a => a.href));
      assert.equal(launchUrl.href.split('?')[0], 'codex://threads/new');
      assert.equal(launchUrl.searchParams.get('prompt'), prompt);
      await page.keyboard.press('Escape');
      await click(page, launch + ':nth-child(2)');
      const claudeUrl = new URL(await page.$eval(handoff + ' dialog a.btn-primary', a => a.href));
      assert.equal(claudeUrl.href.split('?')[0], 'claude://code/new');
      assert.equal(claudeUrl.searchParams.get('q'), prompt);
      await page.keyboard.press('Escape');
    }
    const recorded = await events(page);
    assert.equal(test.posts(), 1);
    assert.deepEqual(recorded.map((r) => r[1]), ['semantic_converter_start', 'semantic_converter_result']);
    assert.equal(recorded[1][2].conversion_status, status);
    assert.equal(recorded[0][2].direction, direction);
    assert.equal(recorded[0][2].input_kind, 'sample');
    assert.ok(!JSON.stringify(recorded).includes('PRIVATE_'));
    const links = await page.$$eval('.sc-next-actions a', (els) => els.map((a) => a.getAttribute('href')));
    assert.deepEqual(links, [`${locale}/solutions/semantic-layer/`, `${locale}/book-a-demo/`]);
    assert.ok(await page.$$eval('.sc-next-actions a', (els) => els.every((a) => a.target === '_blank' && a.rel.includes('noopener') && a.rel.includes('noreferrer'))), 'Related pages preserve the conversion buffers');
    const contrast = await page.evaluate(() => {
      const luminance = (rgb) => rgb.match(/[\d.]+/g).slice(0, 3).map(Number).map(v => v / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((n, v, i) => n + v * [.2126, .7152, .0722][i], 0);
      const bg = luminance(getComputedStyle(document.querySelector('.sc-next-steps')).backgroundColor);
      return [...document.querySelectorAll('.sc-next-steps h2,.sc-next-steps p,.sc-next-steps a')].map(el => { const c = luminance(getComputedStyle(el).color); return (Math.max(c,bg)+.05)/(Math.min(c,bg)+.05); });
    });
    assert.ok(contrast.every(ratio => ratio >= 4.5), 'Result guidance has readable contrast');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true);
    if (status === 'success') {
      await click(page, '.sc-result-toolbar .sc-button:not(.sc-danger)');
      await page.waitForFunction(() => window.downloadRequests === 1);
      const downloaded = await events(page);
      assert.equal(downloaded.filter((r) => r[1] === 'semantic_converter_download').length, 1);
      assert.equal(downloaded.at(-1)[2].edited_output, false);
      // Cancelling the replacement dialog must not submit or count another request.
      await click(page, '.sc-configuration .sc-primary');
      await page.waitForSelector('.ant-modal-confirm');
      await page.focus('.ant-modal-confirm .ant-btn-default'); await page.keyboard.press('Enter');
      await page.waitForSelector('.ant-modal-confirm', { hidden: true });
      assert.equal(test.posts(), 1); assert.equal((await events(page)).length, 3);
    } else {
      await click(page, '.sc-next-actions button');
      await page.waitForSelector('.sc-diagnostics');
      const diagnostics = await page.$eval('.sc-diagnostics', el => el.textContent);
      const hint = locale ? '请核对这条关联' : 'Check the relationship';
      assert.equal(diagnostics.includes(hint), direction === 'export' && status === 'blocked');
      assert.equal(diagnostics.includes('PRIVATE_API_REMEDY'), status === 'partial');
      if (status === 'blocked') {
        assert.equal(await page.$eval('.sc-result-toolbar .sc-button:not(.sc-danger)', (el) => el.disabled), true);
        assert.equal((await events(page)).filter((r) => r[1] === 'semantic_converter_download').length, 0);
      }
    }
    if (direction === 'import') await (await page.$('.sc-next-steps')).screenshot({ path: `${shots}/${status}-${theme}-${width}.png` });
    checks++;
    await test.close();
  }

  for (const accepted of [false, null]) {
    const test = await open({ accepted });
    await click(test.page, '.sc-configuration .sc-primary');
    await test.page.waitForSelector('.sc-next-steps');
    await click(test.page, '.sc-result-toolbar .sc-button:not(.sc-danger)');
    await test.page.waitForFunction(() => window.downloadRequests === 1);
    assert.deepEqual(await events(test.page), []);
    checks++; await test.close();
  }
  for (const mode of ['error', 'invalid', 'timeout', 'hold']) {
    const test = await open({ mode });
    await click(test.page, '.sc-configuration .sc-primary');
    await test.page.waitForFunction(() => window.converterEvents.length >= 1);
    if (mode === 'hold') await click(test.page, '.sc-configuration .sc-button:not(.sc-primary)');
    await test.page.waitForFunction(() => window.converterEvents.length === 2);
    assert.equal((await events(test.page))[1][2].conversion_status, mode === 'timeout' ? 'timeout' : mode === 'hold' ? 'cancelled' : 'error');
    assert.equal(await test.page.$('.sc-next-steps'), null);
    checks++; await test.close();
  }
  const inflight = await open({ mode: 'hold' });
  await click(inflight.page, '.sc-configuration .sc-primary');
  await inflight.page.waitForFunction(() => window.converterEvents.length >= 1);
  await inflight.page.evaluate((key) => { localStorage.setItem(key, JSON.stringify({ necessary: true, analytics: false, version: '2026-10-15', savedAt: Date.now() })); }, consentKey);
  await inflight.release();
  await inflight.page.waitForSelector('.sc-next-steps');
  assert.equal((await events(inflight.page)).length, 1, 'Withdrawal during the request suppresses completion');
  checks++; await inflight.close();

  const failure = await open();
  await click(failure.page, '.sc-configuration .sc-primary'); await failure.page.waitForSelector('.sc-next-steps');
  await failure.page.evaluate(() => { URL.createObjectURL = () => { throw new Error('download unavailable'); }; });
  await click(failure.page, '.sc-result-toolbar .sc-button:not(.sc-danger)');
  await failure.page.waitForFunction(() => document.querySelector('.sc-error')?.textContent.includes('Unable to prepare the download'));
  assert.equal((await events(failure.page)).length, 2);
  checks++; await failure.close();

  const empty = await open({ mode: 'empty' });
  await click(empty.page, '.sc-configuration .sc-primary');
  await empty.page.waitForSelector('.sc-next-steps[data-result-state="empty"]');
  assert.equal(await empty.page.$eval('.sc-result-toolbar .sc-button:not(.sc-danger)', (el) => el.disabled), true);
  assert.ok(!(await empty.page.$eval('.sc-next-steps', (el) => el.textContent)).includes('Download the generated model'));
  checks++; await empty.close();

  const edited = await open();
  await click(edited.page, '.sc-configuration .sc-primary'); await edited.page.waitForSelector('.sc-output-editor .view-lines');
  await edited.page.$eval('.sc-output-editor', (el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await edited.page.locator('.sc-output-editor .view-line').click();
  await edited.page.keyboard.press('Home'); await edited.page.keyboard.type('# reviewed-output\n');
  await edited.page.waitForFunction(() => document.querySelector('.sc-output-editor .view-lines')?.textContent.includes('reviewed-output'));
  await click(edited.page, '.sc-result-toolbar .sc-button:not(.sc-danger)');
  await edited.page.waitForFunction(() => window.converterEvents.length === 3);
  assert.equal((await events(edited.page)).at(-1)[2].edited_output, true);
  await edited.page.$eval('.sc-source', (el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await edited.page.locator('.sc-source .view-line').click();
  await edited.page.keyboard.press('Home'); await edited.page.keyboard.type('# changed-source\n');
  await edited.page.waitForSelector('.sc-next-steps[data-result-state="stale"]');
  assert.equal((await events(edited.page)).length, 3, 'Editing does not count as another conversion');
  checks++; await edited.close();
  assert.deepEqual(errors, []);
  console.log(`PASS ${checks} converter handoff/measurement checks: localized result states, links, six viewport/theme combinations, diagnostics, download requests, consent/redaction, failed/cancelled/invalid/timed-out requests and stale/edited buffers. No live analytics or form submissions.`);
} catch (error) {
  console.error(`Handoff check failed after ${checks} completed checks.`);
  const page = (await browser.pages()).at(-1);
  await page?.screenshot({ path: `${shots}/failure.png` }).catch(() => {});
  throw error;
} finally {
  const proc = browser.process();
  await Promise.race([browser.close(), new Promise((resolve) => setTimeout(resolve, 5000))]);
  if (proc && proc.exitCode === null) { browser.disconnect(); proc.kill('SIGKILL'); }
  server.httpServer.closeAllConnections();
  await new Promise((resolve) => server.httpServer.close(resolve));
}
