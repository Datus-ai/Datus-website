import assert from 'node:assert/strict';
import { requestGuide } from '../server/whitepaper.mjs';

const origin = 'https://datus.ai';
const fields = {
  email:'test@example.invalid', metadata__name:'Test', metadata__company:'Sample',
  metadata__privacy_consent:'agreed',metadata__locale:'zh',
  type:'regular', tag:'unrelated', metadata__lang:'english', metadata__resource_url:'ignored',
};
function request(data, source=origin) {
  return new Request(origin+'/api/whitepaper/',{
    method:'POST',headers:{'Content-Type':'application/json',Origin:source},body:JSON.stringify(data),
  });
}
let calls = 0;
let saved;
let status = 201;
let account = 'datusai';
let state = 'unactivated';
const run = (data=fields,source) => requestGuide(request(data,source),()=>'test-key', async (url,opts)=>{
  calls++;
  if(url.endsWith('/newsletters'))return Response.json({results:[{username:account,id:'datus-id'}]});
  assert.equal(url,'https://api.buttondown.com/v1/subscribers');
  assert.equal(opts.headers['Buttondown-Context'],'datus-id');
  saved=JSON.parse(opts.body);
  return Response.json({id:'test-id',type:state},{status});
});
for (const key of ['email','metadata__name','metadata__company','metadata__privacy_consent','metadata__locale']) {
  assert.equal((await run({...fields,[key]:''})).status,400);
}
assert.equal((await run(fields,'https://other.invalid')).status,403);
assert.equal(calls,0);
account='different';
assert.equal((await run()).status,503);
assert.equal(saved,undefined);
account='datusai';
assert.equal((await run()).status,202);
assert.deepEqual(saved.tags,['semantic-layer-whitepaper-zh']);
assert.equal(saved.type,'unactivated');
assert.equal(saved.metadata.resource_language,'chinese');
assert.equal(saved.metadata.lang,undefined);
assert.equal(saved.metadata.website_newsletter_opt_in,undefined);
assert.equal(saved.metadata.resource_url,undefined);
assert.equal((await run({...fields,metadata__locale:'en',metadata__website_newsletter_opt_in:'true'})).status,202);
assert.deepEqual(saved.tags,['semantic-layer-whitepaper-en']);
assert.equal(saved.metadata.lang,'english');
assert.equal(saved.metadata.website_newsletter_opt_in,'true');
for (status of [400,403,409,429,500]) {
 const reply=await run();
 assert.equal(reply.status,status===429?429:502);
 assert(!JSON.stringify(await reply.json()).includes('test-id'));
}
status=201;
state='regular';
assert.equal((await run()).status,502);
console.log('PASS input validation, origin, account, consent, pending status, language and rejected requests.');
