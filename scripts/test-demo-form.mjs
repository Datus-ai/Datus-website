// Run against a local dev server with VITE_FORMSPREE_ENDPOINT=https://datus-forms.test/demo.
// All requests to that receiver are intercepted; no real submissions are sent.
import puppeteer from 'puppeteer';
import assert from 'node:assert/strict';
const base=process.env.DATUS_FORM_TEST_URL||'http://127.0.0.1:4251';
const receiver='https://datus-forms.test/demo';
const browser=await puppeteer.launch({headless:true,...(process.env.PUPPETEER_EXECUTABLE_PATH?{executablePath:process.env.PUPPETEER_EXECUTABLE_PATH}:{})});
try {
 for(const locale of ['en','zh'])for(const consent of [true,false]){
  const page=await browser.newPage();let mode='failure';const posts=[];
  await page.setRequestInterception(true);
  page.on('request',async r=>{
   if(r.url()===receiver&&r.method()==='OPTIONS')return r.respond({status:204,headers:{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'POST','Access-Control-Allow-Headers':'content-type'}});
   if(r.url()===receiver){posts.push(JSON.parse(r.postData()));await new Promise(resolve=>setTimeout(resolve,250));return r.respond({status:mode==='failure'?500:200,headers:{'Access-Control-Allow-Origin':'*'},contentType:'application/json',body:JSON.stringify(mode==='failure'?{error:'test failure'}:{ok:true})});}
   if(new URL(r.url()).origin===new URL(base).origin)return r.continue();
   return r.abort();
  });
  await page.evaluateOnNewDocument(consent=>localStorage.setItem('datus_website_cookie_consent',JSON.stringify({necessary:true,analytics:consent,version:'2026-10-15',savedAt:Date.now()})),consent);
  const path=(locale==='zh'?'/zh':'')+'/book-a-demo/';
  await page.goto(base+path,{waitUntil:'networkidle0'});
  await page.evaluate(()=>{window.testEvents=[];window.gtag=(...args)=>window.testEvents.push(args);});
  await page.click('form button[type=submit]');assert.equal(posts.length,0);
  await page.type('#demo-name','Demo Reviewer');await page.type('#demo-company','Example Company');await page.type('#demo-email','invalid');
  await page.click('form button[type=submit]');assert.equal(posts.length,0);
  await page.$eval('#demo-email',e=>e.select());await page.type('#demo-email','reviewer@example.com');
  await page.type('#demo-message','A sample business question');
  await page.click('form button[type=submit]');await page.waitForSelector('.demo-error');
  assert.equal(posts.length,1);assert.equal(await page.$eval('#demo-email',e=>e.value),'reviewer@example.com');
  assert.equal((await page.evaluate(()=>window.testEvents.filter(x=>x[1]==='generate_lead'))).length,0);
  mode='success';await page.click('form button[type=submit]');await page.waitForSelector('.demo-success');
  assert.equal(posts.length,2);assert.equal(posts[1].page,path);assert.equal(posts[1].locale,locale);assert.equal(posts[1].email,'reviewer@example.com');
  const leads=await page.evaluate(()=>window.testEvents.filter(x=>x[1]==='generate_lead'));
  assert.equal(leads.length,consent?1:0);
  if(consent){assert.deepEqual(Object.keys(leads[0][2]).sort(),['locale','method','page_path','transport_type']);assert.equal(leads[0][2].page_path,path);assert(!JSON.stringify(leads).includes('reviewer'));}
  await page.close();console.log(`PASS ${locale}, analytics ${consent}: validation, failure/retry, retained input, submission and consent-gated acknowledgement event`);
 }
}finally{await browser.close();}
