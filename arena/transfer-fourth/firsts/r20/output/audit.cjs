const {AxeBuilder}=require('@axe-core/playwright');
require('./runner.cjs')(async({open,fs})=>{
const {auditInterface}=await import('../guide/scripts/audit-interface.mjs');
const {enlargeText,observeEnlargedText,restoreText}=await import('../guide/scripts/text-enlargement.mjs');
const dir='output/'+(process.argv[2]||'');
async function audit(page,name) {
 const rendered=await page.evaluate(auditInterface,{root:'body',minTextPx:12,targetPx:24});
 const axe=await new AxeBuilder({page}).analyze();
 fs.writeFileSync(dir+name+'.json',JSON.stringify({rendered,axe}));
 console.log(name,'axe',axe.violations.map(v=>[v.id,v.nodes.map(n=>n.target.join(' ')).slice(0,4)]),'incomplete',axe.incomplete.map(x=>x.id),'audit',JSON.stringify(rendered.findings||rendered).slice(0,900));
}
for(const width of [320,1240]){
 const p=await open(width,width===320?568:850);
 if(width===320)await audit(p,'welcome');
 await p.locator('#sample').click();await p.locator('.row').first().waitFor();
 await audit(p,'list'+width);
 if(width===320){
  await p.locator('[data-id=p011] .open').tap();await p.locator('#checked').click();
  await audit(p,'editor');await p.keyboard.press('Escape');await audit(p,'draft');await p.locator('#proceed').click();
  await p.locator('#files').tap();await audit(p,'files');await p.keyboard.press('Escape');
 }
 await p.close();
}
for(const width of [320,390,1240]){
 const p=await open(width,width===320?568:800);
 await p.locator('#sample').click();await p.locator('.row').first().waitFor();
 for(const includeRoot of [true,false]){
 const mode=width+'-'+(includeRoot?'all':'fixed'),report={};
 async function inspect(stage){
   await p.waitForTimeout(50);
   await p.screenshot({path:dir+mode+stage+'.jpg'});
   const inspected=await p.evaluate(()=>({
     width:document.documentElement.scrollWidth,root:getComputedStyle(document.documentElement).fontSize,
     sizes:['body','h1#eventName','.identity strong','#notes','#save'].map(s=>getComputedStyle(document.querySelector(s)).fontSize),
     over:[...document.querySelectorAll('body *')].filter(x=>x.clientWidth && x.scrollWidth>x.clientWidth+1 && x.getClientRects().length).map(x=>x.id||x.className||x.nodeName).slice(0,15)
   }));
   console.log(mode,stage,JSON.stringify(inspected));
 }
 report.initial=await p.evaluate(enlargeText,{factor:2,includeRoot});
 await inspect('list');
 await p.locator('[data-id=p011] .open').click();
 report.after=await p.evaluate(observeEnlargedText,'selected');
 report.editor=await p.evaluate(enlargeText,{factor:2,includeRoot});
 await inspect('editor');
 await p.locator('#checked').click();
 await p.locator('#save').click();await p.evaluate(restoreText);
 fs.writeFileSync(dir+mode+'-scales.json',JSON.stringify(report));
 await p.reload();await p.locator('.row').first().waitFor();
 }
 await p.close();
}
});
