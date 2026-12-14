const {AxeBuilder}=require('@axe-core/playwright');
const {auditInterface}=require('../guide/scripts/audit-interface.mjs');
const run=require('./run.cjs'),fs=require('node:fs');
run(async({create,sizes})=>{
 const p=await create(sizes[2]);
 async function inspect(stage){
  const prefix='output/review-'+stage;
  const data=await p.evaluate(auditInterface);
  const violations=(await new AxeBuilder({page:p}).analyze()).violations;
  fs.writeFileSync(prefix+'.json',JSON.stringify({data,violations},null,2));
  console.log(stage,violations.map(v=>[v.id,v.nodes[0].target]),data.findings);
  fs.writeFileSync(prefix+'.txt',await p.locator('body').ariaSnapshot());
  await p.screenshot({path:prefix+'.png'});
 }
 await p.locator('.record[data-entry="E50-S007"]').tap();
 await p.locator('[data-action=scratch]').tap();await inspect('scratch');
 await p.locator('#export').tap();await inspect('export');
 await p.locator('[data-action=close]').tap();await p.locator('#open').tap();
 await inspect('open');await p.locator('#file').setInputFiles('output/walk2/handoff.json');
 await p.locator('[data-action=confirm-import]').waitFor();await inspect('confirm');
 await p.locator('[data-action=confirm-import]').tap();await inspect('restored');
 await p.locator('button.reseed').tap();await inspect('preview');
});
