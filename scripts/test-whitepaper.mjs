// No real mail or subscriber writes. Intercept every non-local request.
import assert from 'node:assert/strict';
import { readFile, mkdir } from 'node:fs/promises';
import puppeteer from 'puppeteer';
import { BUTTONDOWN_FORM_ACTION } from '../src/config/buttondown.mjs';

const base = process.env.DATUS_PREVIEW_URL || 'http://127.0.0.1:4291';
assert.match(base, /^http:\/\/127\.0\.0\.1:\d+$/);
const localDelivery = process.env.VITE_WHITEPAPER_LIVE === '1';
const previewSite = 'https://preview.datus.ai';
const site = 'https://datus.ai';
const submitted = '/newsletter/submitted/';
const confirmed = '/newsletter/confirmed/';
const marker = '?via=buttondown';
const key = 'datus_email_return';
const sitemap = await readFile('dist/sitemap-pages.xml','utf8');
const output = 'output/review';
await mkdir(output, {recursive:true});
const browser = await puppeteer.launch({
  headless: true, executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || puppeteer.executablePath(),
});
try {
  for (const locale of ['zh','en']) {
    const path = (locale === 'zh' ? '/zh' : '') + '/resources/semantic-layer-whitepaper/';
    const lang = locale === 'zh' ? 'chinese' : 'english';
    const html = await (await fetch(base + path)).text();
    assert(html.includes('<h1 id="guide-title">'));
    assert(html.includes('class="guide-form" method="post" action="' + BUTTONDOWN_FORM_ACTION + '"'));
    const prefix = locale === 'zh' ? '/zh' : '';
    const receipt = path + 'check-email/';
    for (const route of [receipt, prefix + submitted, prefix + confirmed]) {
      const res = await fetch(base + route);
      assert.equal(res.status, 200);
      const instructions = await res.text();
      assert(instructions.includes('<meta name="robots" content="noindex, follow"'));
      assert(instructions.includes('rel="canonical" href="' + site + route + '"'));
      for (const code of ['en','zh-Hans','x-default']) assert(instructions.includes('hreflang="'+code+'"'));
      assert(instructions.includes('<h1'));
      assert(!sitemap.includes(route));
      assert(!/\.pdf|\.csv|resource_url|verification_token/i.test(instructions));
    }
    assert(!/\.pdf|\.csv|resource_url|\?confirmed/i.test(html));
    assert(html.includes(locale === 'zh' ? '语义层选型指南' : 'A buyer’s guide to'));
    assert(!/guide-format|guide-contents|guide-preview-note|模拟收件箱/.test(html));
    for (const optIn of [false,true]) {
      const page = await browser.newPage();
      let challenge = false, localPost;
      const logs = [], requests = [], otherPosts = [];
      await page.setRequestInterception(true);
      page.on('request', async r => {
        const url = new URL(r.url());
        if (r.method()==='POST') {
          if (url.href !== BUTTONDOWN_FORM_ACTION || !r.isNavigationRequest()) {
            otherPosts.push(url.origin);
            return r.abort();
          }
          if (page.url().startsWith(base + '/')) {
            localPost = new URLSearchParams(r.postData());
            return r.respond({status:204});
          }
          requests.push(new URLSearchParams(r.postData()));
          if (challenge) return r.respond({status:200,contentType:'text/html',body:'<p>Provider challenge</p>'});
          return r.respond({status:303,headers:{location:site + submitted + marker}});
        }
        if (url.origin === base) return r.continue();
        if (url.origin === site || url.origin === previewSite) {
          const file = url.pathname.endsWith('/') ? url.pathname + 'index.html' : url.pathname;
          const type = {html:'text/html',js:'text/javascript',css:'text/css',svg:'image/svg+xml',png:'image/png',woff2:'font/woff2'}[file.split('.').pop()];
          const body = await readFile('dist' + file).catch(()=>null);
          return r.respond({status:body?200:404,contentType:type,body:body || ''});
        }
        return r.respond({status:200,headers:{'access-control-allow-origin':'*'},contentType:'application/json',body:'{}'});
      });
      page.on('pageerror', e=>logs.push(String(e)));
      page.on('console', c=>{if(c.type()==='error')logs.push(c.text())});
      await page.evaluateOnNewDocument(()=>{
        localStorage.setItem('datus_website_cookie_consent',JSON.stringify({necessary:true,analytics:false,version:'2026-10-15',savedAt:Date.now()}));
      });
      await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value:'reduce' }]);
      await page.setViewport({width:1366,height:768});
      if (!optIn) {
        await page.goto(previewSite + path, {waitUntil:'networkidle0'});
        assert(await page.$('.guide-form button:disabled'));
        await page.goto(base + path, {waitUntil:'networkidle0'});
        assert.equal(await page.$eval('.guide-form button', el=>!el.disabled), localDelivery);
        if (localDelivery) {
          assert.match(await page.$eval('.guide-form small', el=>el.textContent), /真实提交|Live test/);
          await page.evaluate(() => {
            const consent = JSON.parse(localStorage.getItem('datus_website_cookie_consent'));
            localStorage.setItem('datus_website_cookie_consent', JSON.stringify({...consent, analytics:true}));
            window.events = [];
            window.gtag = (...args) => window.events.push(args);
            document.querySelector('#guide-name').value = 'Alex';
            document.querySelector('#guide-company').value = 'Example';
            document.querySelector('#guide-email').value = 'demo@example.invalid';
            document.querySelector('#guide-privacy').checked = true;
          });
          await Promise.all([
            page.waitForResponse(r => r.url() === BUTTONDOWN_FORM_ACTION && r.status() === 204, {timeout:5000}),
            page.click('.guide-form button'),
          ]);
          assert.equal(localPost.get('tag'),'semantic-layer-whitepaper-' + locale);
          assert.equal(localPost.get('metadata__resource_language'),lang);
          assert.equal(localPost.get('metadata__website_newsletter_opt_in'),null);
          assert.equal(await page.evaluate(k => sessionStorage.getItem(k),key),null);
          assert.deepEqual(await page.evaluate(() => window.events),[]);
        }
      }
      await page.goto(site + path + '?utm_source=example',{waitUntil:'networkidle0'});
      await page.waitForSelector('.guide-form button:enabled',{timeout:3500});
      assert.deepEqual(logs,[]);
      const pageData = await page.evaluate(()=>{
        const form=document.querySelector('.guide-form');
        return {
          source:new FormData(form).get('metadata__source_page'),
          lang:new FormData(form).get('metadata__lang'),
          selection:form.querySelector('#guide-newsletter').checked,
          privacyConsent:form.querySelector('#guide-privacy').checked,
          required:Array.from(form.querySelectorAll('input:required'),el=>el.id),
          heroBottom:document.querySelector('.guide-hero').getBoundingClientRect().bottom,
          otherLang:document.querySelector('[data-lang-href]:not([aria-current])').href,
          privacy:form.querySelector('.guide-privacy a').pathname,
          invalid:!form.checkValidity(),
        };
      });
      assert.equal(pageData.source,path);
      assert.equal(pageData.lang,null);
      assert.equal(pageData.selection,false);
      assert.equal(pageData.privacyConsent,false);
      assert.deepEqual(pageData.required,['guide-name','guide-company','guide-email','guide-privacy']);
      assert.equal(pageData.privacy,'/policies/privacy/'); // Approved legal document is English only.
      assert(pageData.otherLang.endsWith('/resources/semantic-layer-whitepaper/?utm_source=example'));
      assert(pageData.invalid && pageData.heroBottom <= 768);
      const previous = '.guide-reader button:nth-of-type(1)';
      const next = '.guide-reader button:nth-of-type(2)';
      async function checkPreview(index) {
        const src = '/whitepaper/preview-' + index + '-' + locale + '.png';
        await page.waitForSelector('.guide-reader[open] img[src="' + src + '"]');
        await page.$eval('.guide-reader img', img => img.decode());
        assert.equal(await page.$eval('.guide-reader span', el => el.textContent), index + ' / 3');
        assert.equal(await page.$eval(previous, el => el.disabled), index === 1);
        assert.equal(await page.$eval(next, el => el.disabled), index === 3);
      }
      await page.click('.guide-sample');
      await checkPreview(1);
      await page.keyboard.press('ArrowLeft');
      await checkPreview(1);
      await page.click(next);
      await checkPreview(2);
      await page.keyboard.press('ArrowRight');
      await checkPreview(3);
      await page.keyboard.press('ArrowRight');
      await checkPreview(3);
      await page.click(previous);
      await checkPreview(2);
      await page.keyboard.press('Escape');
      await page.click('.guide-book');
      await checkPreview(1);
      await page.click('.guide-reader button:last-child');
      await page.click('#guide-newsletter');
      assert.equal(await page.$eval('.guide-form', f=>new FormData(f).get('metadata__lang')),lang);
      if (!optIn) await page.click('#guide-newsletter');
      await page.type('#guide-email','demo@example.invalid');
      await page.type('#guide-name','  ');
      await page.type('#guide-company','  ');
      for (const field of ['#guide-name','#guide-company']) {
        assert.equal(await page.$eval(field,el=>el.validity.patternMismatch),true);
      }
      await page.type('#guide-name','Alex Chen ');
      await page.type('#guide-company','Example Co ');
      await page.click('.guide-form button');
      assert.equal(requests.length,0);
      assert.equal(await page.$eval('#guide-privacy',box=>box.validity.valueMissing),true);
      await page.click('#guide-privacy');
      assert.equal(await page.$eval('.guide-form',f=>f.checkValidity()),true);
      const navigate = async action => {
        await Promise.all([page.waitForNavigation({waitUntil:'domcontentloaded'}), action()]);
      };
      await navigate(() => page.click('.guide-form button'));
      await page.waitForSelector('#guide-inbox',{timeout:6500});
      assert.equal(requests.length,1);
      const fields=requests[0];
      assert.equal(fields.get('metadata__name'),'Alex Chen');
      assert.equal(fields.get('metadata__company'),'Example Co');
      assert.equal(fields.get('metadata__privacy_consent'),'agreed');
      assert.equal(fields.get('email'),'demo@example.invalid');
      assert.equal(fields.get('tag'),'semantic-layer-whitepaper-'+locale);
      assert.equal(fields.get('metadata__resource_language'),lang);
      assert.equal(fields.get('metadata__website_newsletter_opt_in'),optIn ? 'true':null);
      assert.equal(fields.get('metadata__lang'),optIn ? lang:null);
      assert.equal(fields.get('metadata__source_page'),path);
      assert(!fields.toString().includes('utm_source'));
      for (const key of ['confirmed','confirmation_url','redirect','resource_url','verification_token']) {
        assert(!fields.has(key),key);
      }
      assert.equal(fields.get('embed'),'1');
      assert.equal(fields.get('metadata__request_type'),'whitepaper');
      assert.equal(fields.get('metadata__locale'),locale);
      assert.equal(fields.get('metadata__requested_resource'),'semantic-layer-whitepaper');
      const hint = await page.evaluate(k => JSON.parse(sessionStorage.getItem(k)), key);
      assert.deepEqual(hint, {locale,kind:'whitepaper',at:hint.at});
      assert(Number.isFinite(hint.at));
      assert.deepEqual(otherPosts,[]);
      assert.equal(page.url(),site+receipt);
      assert.equal(await page.$eval('#guide-inbox',el=>el.textContent),locale==='zh'?'请查收邮件':'Check your inbox');
      assert.equal((await page.$$('.guide-receipt ol li')).length,2);
      assert(!/demo@example|Alex Chen|Example Co|__guide-preview|confirmation_url|\.pdf\b/i.test(await page.content()));
      assert.equal(await page.$eval('.guide-receipt-help a',el=>el.pathname),path);
      assert(await page.$eval('.guide-receipt-help',el=>el.getBoundingClientRect().bottom<=768));
      if (!optIn) {
        await page.evaluate(async () => { await document.fonts.ready; await Promise.allSettled(document.getAnimations().filter(a=>a.animationName==="site-section-enter").map(a=>a.finished)); });
        await page.screenshot({path:output+'/receipt-'+locale+'.png'});
        await page.setViewport({width:390,height:844});
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));
        await page.screenshot({path:output+'/receipt-mobile-'+locale+'.png'});
      }
      const headerLanguage = '.site-nav__inner [data-lang-href]:not([aria-current])';
      async function checkPage(route) {
        await page.waitForFunction(url => location.href === url && document.getElementById('email-receipt-title'), {timeout:6500}, site + route);
        await page.evaluate(async () => { await document.fonts.ready; });
        assert(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth));
        assert.equal(await page.$('.email-receipt [data-lang-href], .email-receipt .nav-lang-dd'),null);
        const alternate = route.startsWith('/zh/') ? route.slice(3) : '/zh' + route;
        assert.equal(await page.$eval(headerLanguage, el=>el.href), site + alternate);
        assert(!/demo@example|Alex Chen|Example Co|confirmation_url|\.pdf\b/i.test(await page.content()));
      }
      if (optIn) {
        await page.goto(site + confirmed + marker);
        await checkPage(prefix + confirmed);
        assert.equal(await page.evaluate(k => sessionStorage.getItem(k),key),null);
        await page.screenshot({path:output+'/confirmed-'+locale+'.png'});
        // The shared return link has no context on a different device.
        await page.goto(site + confirmed + marker);
        await checkPage(confirmed);
        assert.match(await page.$eval('.email-receipt', el=>el.textContent),/whitepaper/);
        await page.click('.site-nav__inner button.nav-lang');
        await page.waitForSelector(headerLanguage,{visible:true});
        await navigate(() => page.click(headerLanguage));
        await checkPage('/zh' + confirmed);
        // A provider challenge must remain visible until the provider responds.
        challenge = true;
        await page.goto(site + path);
        await page.waitForSelector('.guide-form button:enabled');
        await navigate(() => page.$eval('.guide-form', form => {
          form.querySelector('#guide-name').value = 'Alex';
          form.querySelector('#guide-company').value = 'Example';
          form.querySelector('#guide-email').value = 'demo@example.invalid';
          form.querySelector('#guide-privacy').checked = true;
          form.requestSubmit();
        }));
        assert.equal(page.url(),BUTTONDOWN_FORM_ACTION);
        assert.equal(await page.$eval('p',el=>el.textContent),'Provider challenge');
      } else {
        await navigate(() => page.click('.guide-receipt-help a'));
        await page.waitForSelector('.guide-form button:enabled');
        assert(await page.$eval('form.guide-form',form=>!form.checkValidity() && !form.querySelector('input:checked') && !form.querySelector('#guide-email').value));
        // A direct visit always respects the URL, even with a recent guide request.
        await page.goto(site + submitted);
        await checkPage(submitted);
        // A later newsletter signup supersedes the previous whitepaper hint.
        await page.goto(site + prefix + '/newsletter/');
        const form = '[data-placement="newsletter_page"][data-newsletter-bound]';
        await page.waitForSelector(form);
        await page.type(form + ' input[type=email]', 'demo@example.invalid');
        await navigate(() => page.click(form + ' button'));
        await checkPage(prefix + submitted);
        assert.equal(requests[1].get('metadata__request_type'),'newsletter');
        assert.equal(requests[1].get('metadata__lang'),lang);
        assert(!requests[1].has('tag'));
        await page.screenshot({path:output+'/submitted-mobile-'+locale+'.png'});
        await page.evaluate(k => sessionStorage.setItem(k,JSON.stringify({
          kind:'whitepaper',locale:'zh',at:Date.now()-31*60*1000
        })),key);
        await page.goto(site + submitted + marker);
        await checkPage(submitted);
        assert.equal(await page.evaluate(k => sessionStorage.getItem(k),key),null);
      }
      assert.deepEqual(otherPosts,[]);
      assert.deepEqual(logs,[]);
      await page.close();
      console.log('PASS',locale,'newsletter opt-in:',optIn,'native form and shared returns (intercepted)');
    }
  }
} finally {await browser.close();}
