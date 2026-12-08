import JSZip from 'jszip';
import {readFile,writeFile} from 'node:fs/promises';
const base=new URL('../src/public/templates/lakeshore-retail/',import.meta.url);
const files=['dashboard.html','report.html','application.html','dashboard-summary.html','report-summary.html','summary.css','summary.js','data.json','data.js','style.css','theme.css','theme.js','model.yaml','ontology.yaml','mapping.yaml','README.md','LICENSE-MICROSOFT.txt'];
const zip=new JSZip();
const snapshot=JSON.parse(await readFile(new URL('data.json',base),'utf8'));
for(const name of files)zip.file('lakeshore-retail/'+name,await readFile(new URL(name,base)),{date:new Date(snapshot.generated_at_utc)});
await writeFile(new URL('lakeshore-retail-templates.zip',base),await zip.generateAsync({type:'nodebuffer',compression:'DEFLATE',compressionOptions:{level:6}}));
console.log('Built the runnable Lakeshore reference pack from public sample assets.');
