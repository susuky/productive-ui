const run=require('./env.cjs'),fs=require('node:fs'),assert=require('node:assert/strict');
const root='output/'+process.argv[2]+'/';
fs.mkdirSync(root,{recursive:true});
run(async open=>{
 const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs');
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs');
 for(const width of [320,390,1440]){
  const {page,context,errors,press}=await open(width);
  const click=async s=>press(page.locator(s));
  const shot=async n=>{await page.waitForTimeout(235);await page.screenshot({path:root+width+'-'+n+'.png'})};
  await page.evaluate(()=>{window.orig=Storage.prototype.setItem;Storage.prototype.setItem=function(){throw new DOMException('Storage full','QuotaExceededError')}});
  await click('[data-id="E50-S001"]');await page.locator('#clock').fill('00:33.33');
  await shot('draftfailure');await click('#editor button[type=submit]');
  assert.match(await page.locator('#saved').innerText(),/Not saved/);
  await shot('failedsave');
  await click('#files');
  const [download]=await Promise.all([page.waitForEvent('download'),click('#export')]);await download.saveAs(root+width+'-unsaved.json');await click('#close');
  assert.equal(JSON.parse(fs.readFileSync(root+width+'-unsaved.json')).entries.find(e=>e.entry_id==='E50-S001').seed_time,'00:33.33');
  await page.evaluate(()=>{Storage.prototype.setItem=window.orig});await click('#retry');await page.reload();
  assert.equal(await page.locator('[data-id="E50-S001"] .seed').innerText(),'00:33.33');
  console.log(width,'storage failure notice, export during failure, retry and reload passed');
  await click('#undo');
  for(const [name,options] of [['root',2],['fixed',{factor:2,includeRoot:false}]]){
   await page.evaluate(enlargeText,options);
   await page.locator('[data-id="E50-S002"]').evaluate(e=>e.scrollIntoView({block:'center'}));await shot(name+'-lane');
   console.log(width,name,'lane',await page.locator('[data-id="E50-S002"]').evaluate(e=>[e.offsetWidth,e.offsetHeight,e.querySelector('.swimmer').offsetWidth,e.querySelector('.seed').offsetWidth]));
   await page.evaluate(restoreText);
   await click('[data-id="E50-S002"]');
   await page.evaluate(enlargeText,options);
   await shot(name+'-form');
   const audit=await page.evaluate(auditInterface);
   const geometry=await page.locator('dialog').evaluate(e=>[e.clientWidth,e.scrollWidth,e.clientHeight,e.scrollHeight]);
   console.log(name,geometry,audit.findings.map(e=>e.rule));
   await page.evaluate(restoreText);await click('#close');
  }
  assert.equal(errors.length,0);
  await context.close()
 }
}).catch(e=>{console.error(e);process.exitCode=1});
