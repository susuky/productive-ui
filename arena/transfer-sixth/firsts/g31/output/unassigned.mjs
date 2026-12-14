import {fresh,finish,sizes,log,capture,errors} from './common.mjs';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
try{
await Promise.all(sizes.map(async ([w,h])=>{
  const p=await fresh(w,h), tap=s=>p.locator(s)[w<800?'tap':'click']();
  const south='[data-id="E50-S007"]';
  await p.locator('#import').setInputFiles('output/final-'+w+'-meet.json');
  await tap('[data-action="replace"]');
  await tap('#changes '+south);await tap('#panel [data-action="reinstate"]');
  await capture(p,w+'-unassigned');
  const csv=await Promise.all([p.waitForEvent('download'),tap('#file').then(()=>tap('#panel [data-action="csv"]'))]);
  const path='output/final-'+w+'-unassigned.csv';
  await csv[0].saveAs(path);
  assert.ok(readFileSync(path,'utf8').includes('E50-S007,E50,S007,Ava Chen,South,00:28.01,entered,'));
  await p.locator('#import').setInputFiles(path);
  await tap('[data-action="replace"]');await tap('#changes '+south);
  await tap('#panel [data-action="move"]');
  await tap('[data-action="pick"][data-heat="2"]');
  await tap('[data-action="assign"][data-lane="5"]');
  assert.equal((await p.locator('.lane .row').nth(10).getAttribute('data-id')),'E50-S007');
  await tap('#undo');
  assert.ok((await p.locator('#changes').innerText()).includes('Unassigned'));
  log(w,'PASS unassigned CSV transfer, placement into Heat 2 lane 5 and undo');
  await p.context().close();
}));assert.deepEqual(errors,[])
}finally{await finish()}
