const fs=require('fs'),assert=require('assert/strict');
require('./serve.cjs')(async(make,url)=>{
 const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs');
 await Promise.all([1440,390,320].map(async w=>{
 const p=await make(w),phone=w!==1440,loc=s=>p.locator(s),hit=s=>phone?loc(s).tap():loc(s).click(),pause=ms=>p.waitForTimeout(ms);
 await p.goto(url);await loc('[data-node-id="records"]').waitFor();
 await hit('[data-node-id="records"] text');await loc('#note').fill('Keep west in sync.\nCompare intake.');
 const geometry=await p.evaluate(()=>{const note=document.getElementById('note').getBoundingClientRect();return [innerWidth,innerHeight,note.bottom,document.getElementById('panel').scrollHeight-document.getElementById('panel').clientHeight]});
 console.log(w,'viewport, note bottom, panel scroll',geometry);
 await p.screenshot({path:'output/record-'+w+'.png'});
 for(const opt of [2,{factor:2,includeRoot:false}]){
   await p.evaluate(enlargeText,opt);await pause(100);await hit('#fit');await pause(120);
   console.log(w,'enlarged Fit',await p.evaluate(()=>[innerWidth,innerHeight,...[...document.querySelectorAll('.node')].map(g=>{const r=g.getBoundingClientRect();return r.x>=0&&r.right<=innerWidth})]));
   await p.screenshot({path:'output/fit-'+w+'-'+(typeof opt==='number'?'root':'fixed')+'.png'});
   await p.evaluate(restoreText);await pause(100);await hit('#fit');
 }
 await hit('#dot');await p.evaluate(()=>GraphvizOnline.editor.focus());await p.keyboard.press('Control+Home');await p.keyboard.insertText('// retained from review\n');await pause(500);
 const newDot=await p.evaluate(()=>GraphvizOnline.editor.getValue());assert(newDot.startsWith('// retained'));
 await hit(phone?'#diagram':'#split');await hit('[data-node-id="check_west"] text:first-of-type');await loc('#note').fill('One\nTwo');
 await loc('#engine select').selectOption('circo');await pause(180);
 await hit('#share');const link=await loc('#shareurl').inputValue();
 const other=await make(phone?1440:320);await other.goto(link);await other.locator('[data-node-id="records"]').waitFor();
 assert.equal(await other.evaluate(()=>GraphvizOnline.editor.getValue()),newDot);
 assert.equal(await other.inputValue('#nodes'),'check_west');assert.equal(await other.inputValue('#note'),'One\nTwo');
 await other.fill('#note','Recipient edited\nOne\nTwo');await other.reload();await other.locator('[data-node-id="records"]').waitFor();
 assert.equal(await other.inputValue('#note'),'Recipient edited\nOne\nTwo');
 await other.selectOption('#nodes','records');assert.equal(await other.inputValue('#note'),'Keep west in sync.\nCompare intake.');
 assert.equal(await other.inputValue('#engine select'),'circo');
 console.log(w,'Changed DOT, fresh device edited, reloaded, untouched neighbor preserved OK');
 }));
});
