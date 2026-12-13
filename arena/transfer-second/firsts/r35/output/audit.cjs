const fs=require('fs'),{AxeBuilder}=require('@axe-core/playwright'), assert=require('assert');
require('./server.cjs')(async(browser,url)=>{
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs');
 const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs');
 for(const [width,height] of [[1280,768],[390,740],[320,568]]){
  const c=await browser.newContext({viewport:{width,height}});
  const p=await c.newPage();
  await p.goto(url);await p.waitForSelector('.node.active');await p.waitForTimeout(250);
  p.setDefaultTimeout(2000);
  const audit=await p.evaluate(auditInterface),ax=await new AxeBuilder({page:p}).analyze();
  console.log(width,JSON.stringify(audit).slice(0,410),JSON.stringify(ax.violations.map(i=>[i.id,i.nodes.length,i.nodes[0].target])).slice(0,420));
  fs.writeFileSync('output/audit-'+width+'.json',JSON.stringify({audit,axe:ax.violations},null,2));
  for(const factor of [2,{factor:2,includeRoot:false}]){
    await p.evaluate(enlargeText,factor);
    await p.waitForTimeout(140);
    console.log('200%',factor,await p.evaluate(()=>[document.body.scrollWidth,document.body.clientWidth,document.querySelector('#inspector').scrollWidth,document.querySelector('#inspector').clientWidth]));
    if(typeof factor==='object')await p.screenshot({path:'output/large-'+width+'.png'});
    await p.evaluate(restoreText)
  }
  if(width===1280){
   await p.focus('[aria-label*="review_access"].node');await p.keyboard.press('Enter');
   assert.equal(await p.inputValue('#nodes'),'review_access');
   await p.click('#editor');await p.keyboard.press('Control+End');await p.keyboard.insertText(' // key test');await p.waitForTimeout(400);
   await p.keyboard.press('Control+z');await p.waitForTimeout(500);assert.ok(!(await p.evaluate(()=>GraphvizOnline.editor.getValue())).includes('key test'));
   await p.keyboard.press('Control+Shift+z');await p.waitForTimeout(500);assert.ok((await p.evaluate(()=>GraphvizOnline.editor.getValue())).includes('key test'));
   console.log('PASS keyboard selection, editor undo & redo');
  }
  await c.close();
 }
});
