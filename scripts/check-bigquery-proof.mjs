import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir=fileURLToPath(new URL('../src/pages/databases/engine-pages/bigquery-example/',import.meta.url));
const spec=JSON.parse(readFileSync(join(dir,'cases.json'),'utf8'));
const temporary=mkdtempSync(join(tmpdir(),'datus-bigquery-compile-'));
const connections=join(temporary,'compile-inputs.yaml');
writeFileSync(connections,'datasources: {}\n');
// Compile only, against this empty configuration. Never use a developer's
// model, connections, environment-provided policies, or cloud credentials.
const env={...process.env};
for(const key of Object.keys(env))if(key.startsWith('DOSI_')||key==='OSSIE_DIR')delete env[key];
try{
 const version=execFileSync('dosi',['--version'],{encoding:'utf8',env}).trim();
 assert.equal(version,spec.engine,'Review and regenerate these examples before changing the recorded compiler version.');
 for(const item of spec.cases){
  const args=['query','--model',join(dir,'model.yaml'),'--connections',connections,
   '--metrics',spec.metric,'--group-by',item.groupBy,'--time-dimension',spec.timeDimension,
   '--start-time',item.start,'--end-time',item.end,'--dialect','bigquery','--pretty','--format','json'];
  assert(!args.includes('--execute'));
  const result=JSON.parse(execFileSync('dosi',args,{encoding:'utf8',env}));
  assert.equal(result.dialect,'bigquery');assert.deepEqual(result.warnings,[]);
  assert.equal(result.outputs[0].metric,spec.metric);assert(!('rows' in result));
  const path=join(dir,`${item.key}.sql`);
  if(process.argv.includes('--write'))writeFileSync(path,result.sql+'\n');
  else assert.equal(readFileSync(path,'utf8').trim(),result.sql.trim(),`${item.key}: stored SQL differs from compiler output`);
  console.log(`PASS ${item.key}: GoogleSQL compiled without execution`);
 }
}finally{rmSync(temporary,{recursive:true,force:true});}
