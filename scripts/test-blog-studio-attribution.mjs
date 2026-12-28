import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';
import { blogStudioUrl } from './lib/blog-studio-url.mjs';
import { studioUrl } from '../src/lib/studio-url.mjs';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const canonical = 'https://datus.ai/blog/osi-vs-rdf-owl/';
const a = new URL(blogStudioUrl('https://studio.datus.ai/overview?utm_content=blog_cta', canonical));
const b = new URL(blogStudioUrl('https://studio.datus.ai/overview?utm_content=blog_cta', 'https://datus.ai/blog/what-is-agentic-analytics/'));
assert.equal(a.searchParams.get('utm_content'), 'blog_osi_vs_rdf_owl_cta');
assert.notEqual(a.searchParams.get('utm_content'), b.searchParams.get('utm_content'));
assert.equal(new URL(blogStudioUrl('https://studio.datus.ai/?utm_content=blog_header', 'https://datus.ai/blog/meet_datus/')).searchParams.get('utm_content'), 'blog_meet_datus_header');
assert.equal(a.pathname, '/overview');
assert.equal(a.searchParams.get('utm_source'), 'datus.ai');
assert.equal(a.searchParams.has('utm_medium'), false);
assert.equal(a.searchParams.has('utm_campaign'), false);
const authored = new URL(blogStudioUrl('https://studio.datus.ai/login?utm_content=existing_review&next=%2Foverview#start', canonical));
assert.equal(authored.searchParams.get('utm_content'), 'existing_review');
assert.equal(authored.searchParams.get('next'), '/overview');
assert.equal(authored.pathname, '/login');
assert.equal(authored.hash, '#start');
const body = new URL(blogStudioUrl('https://studio.datus.ai/?view=metrics#result', canonical+'?query=private_example#private_fragment'));
assert.equal(body.searchParams.get('utm_content'), 'blog_osi_vs_rdf_owl_body');
assert.equal(body.searchParams.get('view'), 'metrics');
assert.equal(body.hash, '#result');
assert(!body.href.includes('private_'));
assert.equal(blogStudioUrl('https://docs.datus.ai/?view=metrics', canonical), 'https://docs.datus.ai/?view=metrics');
assert.equal(new URL(blogStudioUrl('https://studio.datus.ai/?utm_content=blog_header', 'https://datus.ai/blog/')).searchParams.get('utm_content'), 'blog_index_header');
for (const invalid of ['https://example.com/blog/private/', 'https://datus.ai/private/', 'not a URL']) {
  const url = new URL(blogStudioUrl('https://studio.datus.ai/', invalid));
  assert.equal(url.searchParams.has('utm_content'), false);
}
const carried = new URL(studioUrl(a.href, {utm_source:'linkedin',utm_medium:'social',utm_campaign:'example_launch'}));
assert.equal(carried.searchParams.get('utm_source'), 'linkedin');
assert.equal(carried.searchParams.get('utm_medium'), 'social');
assert.equal(carried.searchParams.get('utm_campaign'), 'example_launch');
assert.equal(carried.searchParams.get('utm_content'), a.searchParams.get('utm_content'));

function* htmlFiles(dir) {
  for (const e of readdirSync(dir,{withFileTypes:true})) {
    const p=join(dir,e.name);
    if(e.isDirectory()) yield* htmlFiles(p);
    else if(e.name.endsWith('.html')) yield p;
  }
}
const pages = new Map();
let links=0, authoredTags=0;
for (const file of [...htmlFiles(join(ROOT,'dist/blog')), ...htmlFiles(join(ROOT,'dist/zh/blog'))]) {
  const html=readFileSync(file,'utf8');
  if(/name="robots" content="noindex/.test(html))continue;
  const page=html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i)?.[1];
  const matches=[...html.matchAll(/<a\b[^>]*\bhref=(['"])(https:\/\/studio\.datus\.ai(?:[/?#][^'"]*)?)\1/gi)];
  if(!matches.length)continue;
  assert(page,`No canonical at ${file}`);
  const path=new URL(page).pathname;
  const key=path==='/blog/'?'blog_index':path==='/zh/blog/'?'zh_blog_index':path.replace(/^\/+|\/+$/g,'').replace(/[/-]+/g,'_');
  const tags=[];
  for(const m of matches) {
    const url=new URL(m[2].replace(/&amp;/g,'&'));
    const tag=url.searchParams.get('utm_content');
    assert(tag,`${path}: untagged Studio link`);
    assert(!['blog_header','blog_cta'].includes(tag),`${path}: generic tag retained`);
    assert(tag.length<=500,`${path}: exceeds Studio content field`);
    assert.equal(url.searchParams.get('utm_source'),'datus.ai');
    assert(!url.searchParams.has('utm_medium'),`${path}: invented medium`);
    assert(!url.searchParams.has('utm_campaign'),`${path}: invented campaign`);
    if(!tag.startsWith(key+'_'))authoredTags++;
    tags.push(tag);links++;
  }
  assert(tags.includes(key+'_header'),`${path}: header does not identify page`);
  pages.set(path,tags);
}
const entries=readdirSync(join(ROOT,'blog/posts')).filter(f=>f.endsWith('.md')&&f!=='index.md').map(file=>({
  slug:file.slice(0,-3), data:matter(readFileSync(join(ROOT,'blog/posts',file),'utf8')).data,
}));
const articles=entries.filter(x=>!x.data.redirectTo);
const aliases=entries.filter(x=>x.data.redirectTo);
for(const {slug} of articles)assert(pages.has(`/blog/${slug}/`),`Missing generated article ${slug}`);
for(const {slug,data} of aliases) {
  const html=readFileSync(join(ROOT,'dist/blog',slug,'index.html'),'utf8');
  assert(html.includes('noindex'),`${slug}: alias must stay non-indexable`);
  assert(html.includes(`https://datus.ai/blog/${data.redirectTo}/`),`${slug}: alias target changed`);
  assert(!pages.has(`/blog/${slug}/`),`${slug}: alias counted as an article`);
}
assert(pages.has('/blog/'));
assert(pages.has('/zh/blog/'));
const headers=new Map();
for(const [path,tags] of pages) {
  const key=path==='/blog/'?'blog_index':path==='/zh/blog/'?'zh_blog_index':path.replace(/^\/+|\/+$/g,'').replace(/[/-]+/g,'_');
  const tag=key+'_header';
  assert(!headers.has(tag),`Colliding generated placement: ${path} and ${headers.get(tag)}`);
  headers.set(tag,path);
}
console.log(`PASS ${articles.length} articles, ${pages.size} generated pages and ${links} Studio links: distinct page/placement tags, ${authoredTags} authored tags retained, ${aliases.length} legacy redirects preserved, source fallback, destinations, canonical-only identifiers and external campaign separation.`);
