// Starts an isolated local server by default. An explicit DATUS_FORM_TEST_URL
// must serve the fake receiver configuration. External requests are intercepted.
import puppeteer from 'puppeteer';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
const receiver = 'https://datus-forms.test/demo';
let server;
let base = process.env.DATUS_FORM_TEST_URL;
if (!base) {
 process.env.VITE_FORMSPREE_ENDPOINT = receiver;
 server = await createServer({server:{host:'127.0.0.1',port:0,allowedHosts:['datus.ai']}});
 await server.listen();
 base = `http://datus.ai:${server.httpServer.address().port}`;
}
const browser = await puppeteer.launch({headless:true,args:['--host-resolver-rules=MAP datus.ai 127.0.0.1','--no-proxy-server'], ...(process.env.PUPPETEER_EXECUTABLE_PATH ? {executablePath:process.env.PUPPETEER_EXECUTABLE_PATH} : {})});
const forms = [
 {route:'/book-a-demo/', prefix:'demo', message:'message', method:'website_demo_form'},
 {route:'/products/enterprise/', prefix:'ent', message:'problem', method:'enterprise_page_form'},
 {route:'/pricing/', prefix:'enterprise', message:'message', method:'enterprise_inquiry_dialog', dialog:true},
];
try {
 for (const fixture of forms) for (const locale of ['en','zh']) for (const consent of [true,false]) {
  const page = await browser.newPage();
  await page.setViewport(consent ? {width:1440,height:900} : {width:390,height:844});
  let mode = 'failure'; const posts = [];
  await page.setRequestInterception(true);
  page.on('request', async r => {
   if (r.url() === receiver && r.method() === 'OPTIONS') return r.respond({status:204, headers:{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'POST','Access-Control-Allow-Headers':'content-type'}});
   if (r.url() === receiver) {
    posts.push(JSON.parse(r.postData()));
    await new Promise(resolve => setTimeout(resolve,250));
    if (mode === 'network') return r.abort();
    const headers = {'Access-Control-Allow-Origin':'*'};
    if (mode === 'challenge') return r.respond({status:200, headers, contentType:'text/html', body:'<h1>Verification</h1>'});
    const [status, body] = {
     failure: [500, {error:'test failure'}],
     invalid: [422, {errors:[{field:'phone',message:'private receiver detail'}]}],
     limit: [429, {error:'rate limit'}],
     rejected: [200, {ok:false, errors:[{message:'private receiver detail'}]}],
     unknown: [200, {}],
     success: [200, consent ? {next:'https://datus-forms.test/thanks'} : {ok:true}],
    }[mode];
    return r.respond({status, headers, contentType:'application/json', body:JSON.stringify(body)});
   }
   if (new URL(r.url()).origin === new URL(base).origin) return r.continue();
   return r.abort();
  });
  await page.evaluateOnNewDocument(consent => localStorage.setItem('datus_website_cookie_consent', JSON.stringify({necessary:true,analytics:consent,version:'2026-10-15',savedAt:Date.now()})),consent);
  const path = (locale==='zh'?'/zh':'')+fixture.route;
  await page.goto(base+path+'?private=not-for-analytics',{waitUntil:'networkidle0'});
  if (fixture.dialog) {
   await page.click('main .card button');
   await page.waitForSelector('#enterprise-name');
   await page.$eval('[role=dialog]', async el => {await Promise.all(el.getAnimations().map(animation => animation.finished.catch(()=>{})));});
  }
  await page.evaluate(() => {window.testEvents=[]; window.gtag=(...args)=>window.testEvents.push(args);});
  const hasStacks = fixture.prefix !== 'enterprise';
  const expectedStack = hasStacks && consent ? 'Snowflake, BigQuery' : '';
  if (hasStacks) {
   for (const stack of ['Snowflake','BigQuery']) await page.click(`button[data-stack="${stack}"]`);
   if (!consent) for (const stack of ['Snowflake','BigQuery']) await page.click(`button[data-stack="${stack}"]`);
   assert.equal(posts.length,0,'Choosing a stack must not submit');
   assert.equal(await page.$eval('button[data-stack="Snowflake"]',e=>e.getAttribute('aria-pressed')),String(consent));
  }
  const submit = `form:has(#${fixture.prefix}-email) button[type=submit]`;
  const name = `#${fixture.prefix}-name`, email = `#${fixture.prefix}-email`, company = `#${fixture.prefix}-company`;
  const phone = '#' + fixture.prefix + '-phone', wechat = '#' + fixture.prefix + '-wechat';
  const phoneValue = consent ? '+86 138 0000 1234' : '0571-55551234';
  const wechatValue = 'demo_contact_id';
  if (locale === 'zh') {
   assert.equal(await page.$eval(phone, e => e.required && e.type === 'tel' && e.autocomplete === 'tel'), true);
   assert.equal(await page.$eval(wechat, e => e.required), false);
   assert.equal(await page.$eval(phone,e=>e.validity.valueMissing),true);
   await page.type(phone,phoneValue);
  } else {
   assert.equal(await page.$('input[name="phone"],input[name="wechat"]'), null);
  }
  await page.click(submit); assert.equal(posts.length,0);
  await page.type(name,'   '); await page.type(company,'Example Company'); await page.type(email,'reviewer@example.com');
  await page.click(submit); assert.equal(posts.length,0,'Whitespace-only name must not submit');
  await page.$eval(name,e=>e.select()); await page.type(name,'Demo Reviewer');
  await page.$eval(email,e=>e.select()); await page.type(email,'invalid');
  await page.click(submit); assert.equal(posts.length,0);
  await page.$eval(email,e=>e.select()); await page.type(email,'reviewer@example.com');
  if (locale === 'zh') {
   for (const invalid of ['', '   ', 'invalid', '123']) {
    await page.$eval(phone,e=>e.select());
    await page.keyboard.press('Backspace');
    if (invalid) await page.type(phone,invalid);
    assert.equal(await page.$eval(phone,e=>e.checkValidity()),false);
    await page.click(submit);
    assert.equal(posts.length,0,'An invalid phone must not submit');
   }
   await page.$eval(phone,e=>e.select());
   await page.type(phone,phoneValue);
   assert.equal(await page.$eval(phone,e=>e.checkValidity()),true);
   if (consent) await page.type(wechat,'  '+wechatValue+'  ');
  }
  await page.type(`#${fixture.prefix}-${fixture.message}`,'A sample business question');
  await page.click(submit); await page.waitForSelector('[role=alert]');
  assert.equal(posts.length,1);
  const failedEvents=await page.evaluate(()=>window.testEvents);
  assert.equal(failedEvents.filter(x=>x[1]==='lead_form_start').length,consent?1:0,'Start once per edited form');
  assert.equal(failedEvents.filter(x=>x[1]==='lead_form_submit').length,consent?1:0,'Only valid attempts');
  assert.equal(failedEvents.filter(x=>x[1]==='lead_form_error').length,consent?1:0,'Receiver failure is a separate outcome');
  assert.equal(await page.$eval(email,e=>e.value),'reviewer@example.com');
  if (hasStacks) {assert.equal(posts[0].data_stack,expectedStack); assert.equal(await page.$eval('button[data-stack="Snowflake"]',e=>e.getAttribute('aria-pressed')),String(consent));}
  assert.equal((await page.evaluate(()=>window.testEvents.filter(x=>x[1]==='generate_lead'))).length,0);
  if (locale === 'zh' && consent) {
   for (const [scenario, notice] of [
    ['invalid','未通过校验'], ['limit','过于频繁'], ['rejected','未接受'],
    ['challenge','未收到提交确认'], ['unknown','未收到提交确认'], ['network','未收到提交确认'],
   ]) {
    mode = scenario;
    const count = posts.length;
    await page.click(submit);
    await page.waitForFunction((text,expected)=>document.querySelector('[role=alert]')?.textContent.includes(text)
     && window.testEvents.filter(x=>x[1]==='lead_form_error').length === expected,
     {timeout:5000}, notice, count+1);
    assert.equal(posts.length,count+1,'No automatic retries');
    assert(!((await page.$eval('[role=alert]',e=>e.textContent)).includes('private receiver detail')));
    assert.equal(await page.$eval(phone,e=>e.value),phoneValue);
    assert.equal(await page.$eval(wechat,e=>e.value.trim()),wechatValue);
    assert.equal(await page.evaluate(()=>window.testEvents.filter(x=>x[1]==='generate_lead').length),0);
   }
  }
  const failures = posts.length;
  mode='success'; await page.click(submit); await page.waitForSelector(email,{hidden:true});
  assert.equal(posts.length,failures+1); assert.equal(posts.at(-1).email,'reviewer@example.com');
  if (hasStacks) assert.equal(posts.at(-1).data_stack,expectedStack);
  if (fixture.prefix==='demo') {assert.equal(posts.at(-1).page,path); assert.equal(posts.at(-1).locale,locale);}
  for (const payload of posts) {
   if (locale === 'zh') assert.equal(payload.phone,phoneValue);
   else assert(!('phone' in payload));
   if (locale === 'zh' && consent) assert.equal(payload.wechat,wechatValue);
   else assert(!('wechat' in payload),'Omit WeChat on English forms and when optional input is empty');
  }
  const allEvents=await page.evaluate(()=>window.testEvents);
  assert(![phoneValue,wechatValue].some(value=>JSON.stringify(allEvents).includes(value)), 'Contact details must stay out of analytics');
  assert.equal(allEvents.filter(x=>x[1]==='lead_form_start').length,consent?1:0);
  assert.equal(allEvents.filter(x=>x[1]==='lead_form_submit').length,consent?failures+1:0);
  assert.equal(allEvents.filter(x=>x[1]==='lead_form_error').length,consent?failures:0);
  assert(!/reviewer|private|sample business|Example Company|Snowflake|BigQuery/.test(JSON.stringify(allEvents)), 'No form values in any event');
  const leads = await page.evaluate(()=>window.testEvents.filter(x=>x[1]==='generate_lead'));
  assert.equal(leads.length,consent?1:0);
  if (consent) {
   assert.deepEqual(Object.keys(leads[0][2]).sort(),['locale','method','page_path','transport_type']);
   assert.equal(leads[0][2].page_path,path); assert.equal(leads[0][2].method,fixture.method); assert.equal(leads[0][2].locale,locale);
   assert(!/reviewer|private|sample business|Example Company|Snowflake|BigQuery/.test(JSON.stringify(leads)));
  }
  await page.close(); console.log(`PASS ${path}, analytics ${consent}: validation, error/retry, retained input, acknowledgement and privacy`);
 }
 } finally {
 let timer;
 try {
  await Promise.race([browser.close(), new Promise(resolve => {timer=setTimeout(resolve,5000);})]);
 } finally {
  clearTimeout(timer);
  browser.disconnect();
  const process = browser.process();
  if (process && process.exitCode === null) process.kill('SIGKILL');
  await server?.close();
 }
}
