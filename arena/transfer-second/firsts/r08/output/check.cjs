const assert=require('node:assert/strict'),fs=require('fs'),Axe=require('@axe-core/playwright').default;
require('./harness.cjs')(async(b,u)=>{
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs');
 const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs');
 const page=async(width,height,url)=>{
  const context=await b.newContext({viewport:{width,height},hasTouch:width<500});const p=await context.newPage();
  p.on('pageerror',e=>console.log('ERROR',e.message));p.setDefaultTimeout(2500);
  await p.goto(url||u+'site/');await p.waitForSelector('.node');await p.waitForTimeout(180);return p;
 };
 const p=await page(1280,800);
 const dot=await p.evaluate(()=>GraphvizOnline.editor.getValue());
 console.log('exact dot',dot===fs.readFileSync('input/exhibit.dot','utf8'));
 console.log('trace',await p.innerText('#ins'),await p.innerText('#outs'));
 await p.fill('#note','Design proof 設計\nsecond line');
 await p.click('[data-id=review_access]');assert.equal(await p.inputValue('#note'),'');
 await p.fill('#note','Access checklist');
 await p.click('#delete');await p.click('#undo');assert.equal(await p.inputValue('#note'),'Access checklist');
 await p.selectOption('#depth','direct');await p.click('#up');await p.click('#plus');await p.waitForTimeout(200);
 await p.click('#share');const link=await p.inputValue('#shareurl');
 const [file]=await Promise.all([p.waitForEvent('download'),p.click('#export')]);
 await file.saveAs('output/test.json');const snap=JSON.parse(fs.readFileSync('output/test.json'));
 console.log('file',snap.camera,snap.notes,snap.selected);assert.equal(snap.dot,dot);
 const q=await page(390,650,link);
 assert.equal(await q.inputValue('#note'),'Access checklist');assert.equal(await q.inputValue('#depth'),'direct');
 await q.tap('#notes');await q.locator('#results .row').first().tap();assert.equal(await q.inputValue('#note'),'Design proof 設計\nsecond line');
 await q.reload();await q.waitForSelector('#note');console.log('reload',await q.inputValue('#note'));
 const r=await page(320,568);await r.tap('#share');await r.setInputFiles('#file','output/test.json');await r.waitForSelector('#sharing',{state:'hidden'});
 assert.equal(await r.inputValue('#note'),'Access checklist');
 await r.tap('#fit');await r.tap('[data-id=review_design]');console.log('touch',await r.inputValue('#note'));
 for(const pg of [r,q,p]){
  if(pg===p)await p.keyboard.press('Escape');
  const a=await pg.evaluate(auditInterface); console.log('audit',pg.viewportSize(),JSON.stringify(a).slice(0,450));
  const axe=await new Axe({page:pg}).analyze();console.log('axe',axe.violations.map(v=>[v.id,v.nodes.length,v.nodes[0]?.target]));
  for(const arg of [2,{factor:2,includeRoot:false}]){
   await pg.evaluate(enlargeText,arg);console.log('200%',await pg.evaluate(()=>[document.body.scrollWidth,document.querySelector('#options').scrollWidth,document.querySelector('#note').clientWidth]));await pg.evaluate(restoreText)
  }
 }
 await p.selectOption('#engine select','circo');await p.waitForTimeout(140);
 console.log('circo',await p.inputValue('#note'),await p.locator('.node').count());
 for(const fmt of ['svg','png','json','xdot','plain','ps']){
  await p.selectOption('#format select',fmt);await p.waitForTimeout(180);
  const [d]=await Promise.all([p.waitForEvent('download'),p.click('#download')]);console.log('download',d.suggestedFilename(),fs.statSync(await d.path()).size);
 }
 await p.selectOption('#format select','svg');await p.click('#raw input');await p.waitForSelector('#text');console.log('raw',await p.innerText('#text').then(s=>s.slice(0,20)));await p.click('#raw input');
 for(const s of ['digraph { bad ->',dot.replace('label="Review"','label="Updated"')]){
 await p.evaluate(s=>GraphvizOnline.editor.setValue(s,-1),s);await p.waitForTimeout(550);console.log('edit',await p.isVisible('#error'),await p.inputValue('#note'))}
})
