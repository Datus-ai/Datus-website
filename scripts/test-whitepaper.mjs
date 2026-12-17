// No real mail or subscriber writes. Intercept every non-local request.
import assert from 'node:assert/strict';
import { readFile, mkdir } from 'node:fs/promises';
import puppeteer from 'puppeteer';
import { requestGuide } from '../server/whitepaper.mjs';

const base = process.env.DATUS_PREVIEW_URL || 'http://127.0.0.1:4291';
assert.match(base, /^http:\/\/127\.0\.0\.1:\d+$/);
const localLive = process.env.DATUS_WHITEPAPER_LIVE === '1';
const mode = await fetch(base + '/__guide-preview/mode');
assert.equal(mode.headers.get('cache-control'), 'no-store');
assert.deepEqual(await mode.json(), {live: localLive});
const output = 'output/review';
await mkdir(output, {recursive:true});
const browser = await puppeteer.launch({
  headless: true, executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
});
try {
  for (const locale of ['zh','en']) {
    const path = (locale === 'zh' ? '/zh' : '') + '/resources/semantic-layer-whitepaper/';
    const lang = locale === 'zh' ? 'chinese' : 'english';
    const html = await (await fetch(base + path)).text();
    assert(html.includes('<h1 id="guide-title">'));
    assert(html.includes('action="/api/whitepaper/"'));
    const receipt = path + 'check-email/';
    const instructions = await (await fetch(base + receipt)).text();
    assert(instructions.includes('<meta name="robots" content="noindex, follow"'));
    assert(instructions.includes('rel="canonical" href="https://datus.ai' + receipt + '"'));
    for(const code of ['en','zh-Hans','x-default'])assert(instructions.includes('hreflang="'+code+'"'));
    assert(!(await readFile('dist/sitemap-pages.xml','utf8')).includes(receipt));
    assert(!/\.pdf|\.csv|resource_url|\?confirmed/i.test(html));
    for(const retired of ['file/invalid','verify']) {
      const res=await fetch(base+'/__guide-preview/'+retired, {method:retired==='verify'?'POST':'GET'});
      assert.equal(res.status,410);
      assert.equal(await res.text(),'');
    }
    assert(html.includes(locale === 'zh' ? '语义层选型指南' : 'A buyer’s guide to'));
    assert(!/guide-format|guide-contents|guide-preview-note|模拟收件箱/.test(html));
    for (const live of [false,true]) {
      const page = await browser.newPage();
      const origin = live ? 'https://datus.ai' : base;
      const logs = [], requests = [], otherPosts = [];
      await page.setRequestInterception(true);
      page.on('request', async r => {
        const url = new URL(r.url());
        if (r.method()==='POST') {
          if (url.href !== origin + '/api/whitepaper/') {
            otherPosts.push(url.origin);
            return r.abort();
          }
          requests.push(new URLSearchParams(JSON.parse(r.postData())));
          if (requests.length===1) return r.respond({status:200,contentType:'text/html',body:'<p>No delivery</p>'});
          const incoming = new Request(url, {method:'POST',headers:r.headers(),body:r.postData()});
          const reply = await requestGuide(incoming, ()=>'fake',async (endpoint, opts) => {
            if(endpoint.endsWith('/newsletters'))return Response.json({results:[{id:'local-list',username:'datusai'}]});
            const body = JSON.parse(opts.body);
            if (opts.headers['Buttondown-Context']!=='local-list' || body.type !== 'unactivated' ||
              body.tags[0] !== 'semantic-layer-whitepaper-'+locale || body.metadata.resource_language!==lang ||
              body.metadata.website_newsletter_opt_in!==(locale==='en'?'true':undefined))return new Response(null,{status:400});
            return Response.json({id:'mock',type:'unactivated'},{status:201});
          });
          return r.respond({status:reply.status,contentType:'application/json',body:await reply.text()});
        }
        if (url.origin === base) return r.continue();
        if (url.origin === 'https://datus.ai') {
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
      await page.setViewport({width:1366,height:768});
      await page.goto(origin + path + '?utm_source=example',{waitUntil:'networkidle0'});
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
      await page.click('.guide-sample');
      await page.click('.guide-reader button:nth-of-type(2)');
      assert((await page.$eval('.guide-reader img', img=>img.src)).endsWith('/opening-'+locale+'.png'));
      await page.keyboard.press('Escape');
      await page.click('#guide-newsletter');
      assert.equal(await page.$eval('.guide-form', f=>new FormData(f).get('metadata__lang')),lang);
      if(locale==='zh')await page.click('#guide-newsletter');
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
      if(live || localLive) {
        await page.click('.guide-form button');
        await page.waitForSelector('.guide-error',{timeout:4000});
        assert.equal(new URL(page.url()).pathname,path);
        assert.equal(await page.$eval('#guide-email',el=>el.value),'demo@example.invalid');
        await Promise.all([page.waitForNavigation({timeout:6000}),page.click('.guide-form button')]);
        assert.equal(requests.length,2);
        const fields=requests[1];
        assert.equal(fields.get('metadata__name'),'Alex Chen');
        assert.equal(fields.get('metadata__company'),'Example Co');
        assert.equal(fields.get('metadata__privacy_consent'),'agreed');
        assert.equal(fields.get('email'),'demo@example.invalid');
        assert.equal(fields.get('tag'),'semantic-layer-whitepaper-'+locale);
        assert.equal(fields.get('metadata__resource_language'),lang);
        assert.equal(fields.get('metadata__website_newsletter_opt_in'),locale==='en'?'true':null);
        assert.equal(fields.get('metadata__lang'),locale==='en'?lang:null);
        assert.equal(fields.get('metadata__source_page'),path);
        assert(!fields.toString().includes('utm_source'));
        for (const key of ['confirmed','confirmation_url','redirect','resource_url','verification_token']) {
          assert(!fields.has(key),key);
        }
      } else {
        await Promise.all([page.waitForNavigation({timeout:6000}),page.click('.guide-form button')]);
        assert.equal(requests.length,0);
      }
      assert.deepEqual(otherPosts,[]);
      assert.equal(page.url(),origin+receipt);
      assert.equal(await page.$eval('#guide-inbox',el=>el.textContent),locale==='zh'?'请查收邮件':'Check your inbox');
      assert.equal((await page.$$('.guide-receipt ol li')).length,2);
      assert(!/demo@example|Alex Chen|Example Co|__guide-preview|confirmation_url|\.pdf\b/i.test(await page.content()));
      assert.equal(await page.$eval('.guide-receipt-help a',el=>el.pathname),path);
      assert(await page.$eval('.guide-receipt-help',el=>el.getBoundingClientRect().bottom<=768));
      if (!live) {
        await page.evaluate(async () => { await document.fonts.ready; await Promise.allSettled(document.getAnimations().filter(a=>a.animationName==="site-section-enter").map(a=>a.finished)); });
        await page.screenshot({path:output+'/receipt-'+locale+'.png'});
        await page.setViewport({width:390,height:844});
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));
        await page.screenshot({path:output+'/receipt-mobile-'+locale+'.png'});
        await Promise.all([page.waitForNavigation(),page.click('.guide-receipt-help a')]);
        await page.waitForSelector('.guide-form button:enabled');
        assert(await page.$eval('form.guide-form',form=>!form.checkValidity() && !form.querySelector('input:checked') && !form.querySelector('#guide-email').value));
      }
      assert.deepEqual(logs,[]);
      await page.close();
      console.log('PASS',locale,origin,live || localLive?'retry and receipt (intercepted)':'receipt without a post');
    }
  }
} finally {await browser.close();}
