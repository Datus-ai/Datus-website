import puppeteer from 'puppeteer';
import { readFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { evaluationCopy } from './lib/semantic-evaluation-copy.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = resolve(root, 'src/public/downloads');
const font = (await readFile(resolve(root, 'src/public/fonts/inter/inter-latin-wght-normal.woff2'))).toString('base64');
const logo = (await readFile(resolve(root, 'src/public/logo_light.svg'))).toString('base64');
const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const browser = await puppeteer.launch({headless:true, ...(process.env.PUPPETEER_EXECUTABLE_PATH ? {executablePath:process.env.PUPPETEER_EXECUTABLE_PATH} : {})});
await mkdir(output, {recursive:true});
try {
 for (const [locale,t] of Object.entries(evaluationCopy)) {
  const header = `<header><img alt="Datus" src="data:image/svg+xml;base64,${logo}"><span>${escape(t.label)}</span></header>`;
  const footer = n => `<footer><a href="https://${t.footer}">${escape(t.footer)}</a><span>${escape(t.page)} ${n} / 2</span></footer>`;
  const checks = start => t.checks.slice(start,start+3).map((item,i)=>`<article><div class="check-heading"><b>${String(start+i+1).padStart(2,'0')}</b><h3>${escape(item.title)}</h3></div><p>${escape(item.text)}</p><div class="record">${escape(t.record)}</div><div class="evidence">${escape(t.evidence)}<span></span></div></article>`).join('');
  const html = `<!doctype html><html lang="${t.lang}"><head><meta charset="utf-8"><title>${escape(t.title)} | Datus</title><style>
  @font-face{font-family:Inter;src:url(data:font/woff2;base64,${font}) format('woff2');font-weight:100 900}
  @page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;color:#171b18;font:10pt/1.5 Inter,system-ui,Arial,sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .sheet{position:relative;width:210mm;height:297mm;padding:15mm 17mm 16mm;break-after:page;overflow:hidden}.sheet:last-child{break-after:auto}
  header{display:flex;align-items:center;justify-content:space-between;padding-bottom:5mm;border-bottom:1px solid #d9dcd6}header img{width:31mm;height:auto}header span{font-size:8pt;color:#565e57;letter-spacing:1px}
  h1{font-size:27pt;line-height:1.15;font-weight:550;letter-spacing:-.8px;margin:7mm 0 3mm;max-width:160mm}h2{font-size:14pt;font-weight:550;margin:5mm 0 3mm}h3{font-size:11pt;font-weight:600;margin:0}
  p{margin:0 0 3mm;color:#4f5852}.intro{max-width:165mm}.fields{display:grid;grid-template-columns:1fr 1fr;gap:4mm 9mm;margin:5mm 0}.field{font-size:8pt;color:#586259}.field span{display:block;height:7mm;border-bottom:1px solid #adb5ad}
  .baseline{padding:3.5mm 4mm;background:#f4f2fc;border-left:2px solid #7355d8}.baseline b{font-size:9pt}.baseline p{font-size:8.5pt;margin:1mm 0 0;line-height:1.5}
  article{margin:0 0 4mm;padding:3.5mm 0 4mm;border-bottom:1px solid #d9dcd6;break-inside:avoid}.check-heading{display:flex;align-items:baseline;gap:3mm;margin-bottom:1.5mm}.check-heading b{font-size:9pt;color:#7355d8}
  article p{font-size:9pt;line-height:1.5;margin-bottom:2mm}.record{font-size:8pt;color:#586259}.evidence{font-size:8pt;color:#586259;display:flex;align-items:center;gap:2mm;margin-top:3mm}.evidence span{height:4mm;flex:1;border-bottom:1px solid #adb5ad}
  .decision{margin-top:5mm;padding:4mm;border:1px solid #d9dcd6;border-radius:3mm}.decision h2{margin:0 0 2mm}.decision .fields{margin:2mm 0 0}.note{font-size:8pt;color:#586259;margin-top:4mm}
  footer{position:absolute;bottom:9mm;left:17mm;right:17mm;display:flex;justify-content:space-between;align-items:center;font-size:8pt;color:#667067}footer a{color:inherit;text-decoration:none}
  html[lang=zh-CN] h1{font-size:24pt;letter-spacing:0}html[lang=zh-CN] article p{font-size:9.5pt;line-height:1.65}
  </style></head><body><section class="sheet">${header}<h1>${escape(t.title)}</h1><p class="intro">${escape(t.intro)}</p><div class="fields">${t.fields.map(f=>`<div class="field">${escape(f)}<span></span></div>`).join('')}</div><aside class="baseline"><b>${escape(t.baseline)}</b><p>${escape(t.baselineText)}</p></aside><h2>${escape(t.firstTitle)}</h2>${checks(0)}${footer(1)}</section><section class="sheet">${header}<h2>${escape(t.secondTitle)}</h2><p>${escape(t.secondIntro)}</p>${checks(3)}<aside class="decision"><h2>${escape(t.decisionTitle)}</h2><p>${escape(t.decision)}</p><div class="fields">${t.decisionFields.map(f=>`<div class="field">${escape(f)}<span></span></div>`).join('')}</div></aside><p class="note">${escape(t.note)}</p>${footer(2)}</section></body></html>`;
  const page=await browser.newPage();
  // Self-contained content, no external resources or tracking requests.
  await page.setContent(html,{waitUntil:'load'});
  await page.evaluate(()=>document.fonts.ready);
  const layout=await page.evaluate(()=>[...document.querySelectorAll('.sheet')].map(el=>({overflow:el.scrollHeight>el.clientHeight,footerOverlap:[...el.children].filter(child=>child.tagName!=='FOOTER').some(child=>child.getBoundingClientRect().bottom>el.querySelector('footer').getBoundingClientRect().top)})));
  if(layout.some(p=>p.overflow||p.footerOverlap))throw new Error(`${locale} worksheet content exceeds its page: ${JSON.stringify(layout)}`);
  const path=resolve(output,`semantic-layer-evaluation-${locale}.pdf`);
  await page.pdf({path,preferCSSPageSize:true,printBackground:true,tagged:true});
  await page.close();console.log(`Wrote ${path}`);
 }
}finally{await browser.close();}
