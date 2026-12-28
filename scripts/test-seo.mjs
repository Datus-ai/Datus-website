import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { runInNewContext } from 'node:vm';
import { latestDate, sitemapLastmod, sitemapIndex } from './lib/sitemap-dates.mjs';

assert.equal(latestDate(['2026-02-30', 'bad', '2026-10-27', '2026-06-11']), '2026-10-27');
assert.equal(latestDate([]), undefined);
const old = '<url><lastmod>2026-06-11</lastmod></url>';
const newer = '<url><lastmod>2026-10-27</lastmod></url>';
const fixture = sitemapIndex('https://datus.ai', [{path:'/pages.xml',xml:newer},{path:'/blog.xml',xml:old},{path:'/empty.xml',xml:''}]);
assert(fixture.includes('<loc>https://datus.ai/pages.xml</loc><lastmod>2026-10-27</lastmod>'));
assert(fixture.includes('<loc>https://datus.ai/blog.xml</loc><lastmod>2026-06-11</lastmod>'));
assert(fixture.includes('<loc>https://datus.ai/empty.xml</loc></sitemap>'));
const read = path => readFileSync(join('dist', path), 'utf8');
const attr = (tag, name) => tag.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1];
const metas = html => Object.fromEntries([...html.matchAll(/<meta\b[^>]*>/g)].map(([tag])=>[attr(tag,'name')||attr(tag,'property'),attr(tag,'content')]));
const canonical = html => [...html.matchAll(/<link\b[^>]*>/g)].map(([tag])=>tag).find(tag=>attr(tag,'rel')==='canonical');
const sitemap = read('sitemap-pages.xml');
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
const titles = new Set();
const converterHeadings = new Set();
const converterIntros = new Set();
for (const url of urls) {
 const path = url.replace('https://datus.ai/', '');
 const html = read(`${path}index.html`), meta = metas(html);
 const title = html.match(/<title>(.*?)<\/title>/s)?.[1];
 assert(title && !titles.has(title), `Unique title: ${url}`); titles.add(title);
 assert(meta.description, `Description: ${url}`);
 assert.equal(attr(canonical(html)||'', 'href'), url, `Canonical: ${url}`);
 assert.equal((html.match(/<h1\b/g)||[]).length, 1, `SSR heading: ${url}`);
 if (/apache-ossie-converter\/[^/]+\/$/.test(path)) {
  const heading = html.match(/<h1[^>]*>(.*?)<\/h1>/s)?.[1];
  const intro = html.match(/class="container converter-prose"><h2>[^<]*<\/h2><p>(.*?)<\/p>/s)?.[1];
  assert(heading && !converterHeadings.has(heading), `Unique converter H1: ${url}`);
  assert(intro && !converterIntros.has(intro), `Unique converter body: ${url}`);
  converterHeadings.add(heading); converterIntros.add(intro);
 }

 if (!path.startsWith('policies/privacy/') && !path.startsWith('policies/terms/')) {
  for (const lang of ['en','zh-Hans','x-default']) assert(html.includes(`hreflang="${lang}"`),`hreflang ${url}`);
 }
 for (const key of ['og:image','twitter:image']) {
  assert(meta[key]?.startsWith('https://datus.ai/'), `Share image: ${url}`);
  assert(existsSync(join('dist',meta[key].replace('https://datus.ai/',''))), `Existing image: ${url}`);
 }
 for (const [,json] of html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) JSON.parse(json);
}
console.log(`PASS ${urls.length} marketing pages: unique titles, descriptions, SSR, canonicals, hreflang, images and JSON-LD parsing`);
for (const prefix of ['', 'zh/']) for (const path of ['', 'products/cli/', 'products/studio/', 'solutions/semantic-layer/']) {
 const html = read(`${prefix}${path}index.html`);
 const matches = [...html.matchAll(/<script id="datus-entity-graph" type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
 assert.equal(matches.length,1);
 const graph = JSON.parse(matches[0][1])['@graph'];
 const ids = new Set(graph.map(n=>n['@id']));assert.equal(ids.size,graph.length,'No duplicate entity IDs');
 const organization = graph.find(n=>n['@type']==='Organization');
 assert.equal(organization['@id'],'https://datus.ai/#organization');assert.equal(organization.url,'https://datus.ai/');
 const page = graph.find(n=>n['@type']==='WebPage');
 assert.equal(page.url,`https://datus.ai/${prefix}${path}`);
 assert.equal(page.inLanguage,prefix?'zh-CN':'en-US');
 assert.equal(page.name,html.match(/<title>(.*?)<\/title>/s)[1]);
 for (const ref of page.about) assert(ids.has(ref['@id']));
 const applications=graph.filter(n=>['SoftwareApplication','WebApplication'].includes(n['@type']));
 for(const app of applications) assert.equal(app.publisher['@id'],organization['@id']);
 const dosi=applications.find(n=>n.name==='DOSI');if(dosi) assert.equal(dosi.license,'Elastic License 2.0');
 const agent=applications.find(n=>n.name==='Datus Agent');if(agent) assert.equal(agent.license,'https://www.apache.org/licenses/LICENSE-2.0');
}
console.log('PASS entity identities, localized page names/URLs, publisher links and product licensing in 8 SSR pages');
const index=read('sitemap.xml');
for(const [,entry] of index.matchAll(/<sitemap>(.*?)<\/sitemap>/gs)){
 const loc=entry.match(/<loc>(.*?)<\/loc>/)[1];
 assert.equal(sitemapLastmod(entry),sitemapLastmod(read(loc.replace('https://datus.ai/',''))));
}
const blog=read('blog/sitemap.xml');
const translated = new Set(['/blog/', ...readdirSync('blog/posts/zh')
 .filter(f => f.endsWith('.md')).map(f => `/blog/${f.slice(0, -3)}/`)]);
const expectedZh = [...translated].map(url => '/zh' + url).sort();
const actualZh = [...blog.matchAll(/<loc>https:\/\/datus\.ai(\/zh\/blog\/[^<]*)<\/loc>/g)].map(m=>m[1]).sort();
assert.deepEqual(actualZh, expectedZh, 'Only authored translations and their index belong in the blog sitemap');
assert(!sitemap.includes('/zh/blog/'));
for (const url of translated) {
 const en = 'https://datus.ai' + url, zh = 'https://datus.ai/zh' + url;
 for (const target of [en, zh]) {
  const pathname = new URL(target).pathname;
  const html = read(pathname.slice(1) + 'index.html');
  const entry = blog.split('<url>').find(item=>item.startsWith(`<loc>${target}</loc>`));
  assert(entry, target);
  assert.equal(attr(canonical(html), 'href'), target);
  assert.equal(metas(html)['og:url'], target);
  assert(html.includes(`<html lang="${target===zh?'zh-CN':'en-US'}"`));
  assert(!metas(html).robots.includes('noindex'));
  assert(html.includes(`data-lang-href="${target === zh ? url : '/zh' + url}"`));
  assert.equal((html.match(/<h1\b/g)||[]).length,1);
  for (const [code,href] of [['en',en],['zh-Hans',zh],['x-default',en]]) {
   const alternate = `hreflang="${code}" href="${href}"`;
   assert(html.includes(alternate) && entry.split('</url>')[0].includes(alternate), target + ' ' + code);
  }
 }
 const html = read('zh' + url + 'index.html');
 assert(html.includes('name="metadata__lang" value="chinese"'));
 assert(html.includes('href="/zh/book-a-demo/"'));
 if (url !== '/blog/') {
  const article = read(url.slice(1) + 'index.html');
  const sectionIds = body => [...body.matchAll(/<h[2-6] id="([^"]+)"[^>]*><a class="header-anchor"|<div class="post-title-anchor" id="([^"]+)"/g)].map(m => m[1] || m[2]);
  assert.deepEqual(sectionIds(html), sectionIds(article), `Matching translated sections at ${url}`);
  const groups = (prefix) => {
   const cards = [...read(prefix + 'blog/index.html').matchAll(/<article class="journal-card" data-categories="([^"]+)"[^>]*>\s*<a href="([^"]+)"/g)];
   return cards.find(([, , path]) => path === (prefix ? '/zh' : '') + url)?.[1];
  };
  assert(groups('zh/'), `Missing translation in blog feed at ${url}`);
  assert.equal(groups('zh/'), groups(''), `Matching category filters at ${url}`);
  assert(html.includes('"inLanguage":"zh-CN"') && html.includes('"mainEntityOfPage":"' + zh + '"'));
  assert.notEqual(metas(html).description, metas(read(url.slice(1) + 'index.html')).description);
 }
}
assert(read('zh/index.html').includes('href="/zh/blog/"'));
const llms=read('llms.txt');assert(llms.includes('The trusted enterprise data context for AI agents.'));
assert(llms.includes('Elastic License 2.0'));assert(llms.includes('https://datus.ai/solutions/semantic-layer/'));
for(const [,url] of llms.matchAll(/\]\((https:\/\/datus.ai\/[^)]*)\)/g)){
 const relative=url.replace('https://datus.ai/','');assert(existsSync(join('dist',relative))||existsSync(join('dist',relative,'index.html')),url);
}
assert(read('robots.txt').includes('Allow: /'));
console.log('PASS sitemap dates, localized blog, llms links/positioning and crawler access');

// Historical post URLs must terminate at an indexable, self-canonical article.
// Read the generated sitemap so future posts join this contract automatically.
const postUrls = [...blog.matchAll(/<loc>(https:\/\/datus\.ai\/blog\/([^/<]+)\/)<\/loc>/g)]
  .filter(([, , slug]) => existsSync(join('blog', 'posts', `${slug}.md`)));
const postTitles = new Set(), postDescriptions = new Set();
for (const [, url, slug] of postUrls) {
 const destination = read(`blog/${slug}/index.html`);
 if (!translated.has(`/blog/${slug}/`)) {
  assert(!destination.includes('hreflang="zh-Hans"'), `No Chinese alternate for ${slug}`);
  assert(!existsSync(join('dist/zh/blog', slug, 'index.html')), `No Chinese copy of ${slug}`);
 }
 const title = destination.match(/<title>(.*?)<\/title>/s)?.[1];
 const description = metas(destination).description;
 assert(title && !postTitles.has(title), `Unique blog title: ${url}`); postTitles.add(title);
 assert(description && !postDescriptions.has(description), `Unique blog description: ${url}`); postDescriptions.add(description);
 assert.equal(attr(canonical(destination), 'href'), url);
 assert(!metas(destination).robots?.includes('noindex'), `Indexable article: ${url}`);
 for (const prefix of ['posts', 'blog/posts']) {
  for (const path of [`${prefix}/${slug}/index.html`, `${prefix}/${slug}.html`]) {
   const stub = read(path);
   assert.equal(attr(canonical(stub), 'href'), url, `Legacy destination: ${path}`);
   assert(stub.includes(`content="0; url=/blog/${slug}/"`), `Immediate redirect: ${path}`);
   let navigated;
   const script = stub.match(/<script>([\s\S]*?)<\/script>/)[1];
   runInNewContext(script, { location: { search: '?utm_source=test', hash: '#details', replace: value => { navigated = value; } } });
   assert.equal(navigated, `/blog/${slug}/?utm_source=test#details`);
  }
 }
}
const retiredSlug = 'best-data-engineering-agents';
const primarySlug = 'best-data-engineering-agents-2026';
const primaryUrl = `https://datus.ai/blog/${primarySlug}/`;
assert(!blog.includes(`/blog/${retiredSlug}/`), 'Retired duplicate omitted from blog sitemap');
assert(!read('blog/index.html').includes(`href="/blog/${retiredSlug}/"`), 'Retired duplicate omitted from blog index');
for (const path of [`blog/${retiredSlug}/index.html`, `blog/posts/${retiredSlug}/index.html`,
  `blog/posts/${retiredSlug}.html`, `posts/${retiredSlug}/index.html`, `posts/${retiredSlug}.html`]) {
 const stub = read(path);
 assert.equal(attr(canonical(stub), 'href'), primaryUrl, `Retired article canonical: ${path}`);
 assert.equal(metas(stub).robots, 'noindex, follow', `Retired article noindex: ${path}`);
 assert(!metas(stub).description, `Retired article has no duplicate description: ${path}`);
 assert(stub.includes(`content="0; url=/blog/${primarySlug}/"`), `Retired article redirect: ${path}`);
 let navigated;
 const script = stub.match(/<script>([\s\S]*?)<\/script>/)[1];
 runInNewContext(script, { location: { search: '?utm_source=test', hash: '#details', replace: value => { navigated = value; } } });
 assert.equal(navigated, `/blog/${primarySlug}/?utm_source=test#details`);
}
for (const [, , slug] of postUrls) {
 assert(!read(`blog/${slug}/index.html`).includes(`href="/blog/${retiredSlug}/"`), `No internal link to retired duplicate: ${slug}`);
}
assert.equal(attr(canonical(read('blog/what-is-mcp-data-engineering/index.html')), 'href'),
 'https://datus.ai/blog/mcp-data-engineering/');
assert(!blog.includes('https://datus.ai/posts/'));
assert(!blog.includes('https://datus.ai/blog/posts/'));
console.log(`PASS ${postUrls.length} articles: indexable destinations, legacy routes, query and fragment preservation`);
