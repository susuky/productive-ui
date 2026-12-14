import {run,example} from './browser.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const tag=process.argv[2]||'matrix';
const mixed='┌─┬─┐     <root>    &     café\n│ │ ├───► "A & B"   路徑\n└─┴─┘\n\n   \' \u0060  ]]>    3 < 8 and 10 > 1';
const wide='┌'+'─'.repeat(90)+'┐\n'+Array.from({length:29},(_,i)=>'│ '+('Row '+(i+1)+'  A & B').padEnd(89,' ')+'│').join('\n')+'\n└'+'─'.repeat(90)+'┘';
await run(async ({page,width,height,id,mobile,press,paste,shot,context})=>{
 await page.reload();await page.locator('canvas').waitFor();
 const modal=id('svg-preview'), save=id('download-svg'), stage=modal.getByRole('region');
 const choose=modal.locator('select');
 try{
 if(!mobile){
   await paste(mixed);
   await press(id('export-button'));await press(page.getByRole('button',{name:'Preview text'}));await press(id('preview-svg'));
   const wrappers=await choose.nth(1).locator('option').evaluateAll(opts=>opts.map(o=>o.value));
   const all=[];
   for (const charset of ['extended','basic']){
    await choose.first().selectOption(charset);
    for (const wrap of wrappers){
     await choose.nth(1).selectOption(wrap);
     const expected=await id('export-text').textContent(), render=(await modal.locator('text').allTextContents()).join('\n');
     assert.equal(render,expected);
     if(charset==='extended'&&wrap==='four-spaces'){
       await page.evaluate(()=>document.fonts.ready);
       await shot(tag+'-mixed');
       const x=await modal.locator('text').evaluateAll(els=>els.slice(0,3).map(el=>el.getStartPositionOfChar(4).x));
       console.log('box x coordinates',x);
       assert(x.every(a=>Math.abs(a-x[0])<0.1));
     }
     console.log('download',charset,wrap);
     await page.waitForTimeout(410);
     const [d]=await Promise.all([page.waitForEvent('download'),save.click()]);
     const s=fs.readFileSync(await d.path(),'utf8');
     const rows=await page.evaluate(xml=>{
       const doc=new DOMParser().parseFromString(xml,'image/svg+xml');
       if(doc.querySelector('parsererror'))throw new Error('Invalid XML');
       return Array.from(doc.querySelectorAll('text'),n=>n.textContent).join('\n');
     },s);
     assert.equal(rows,expected);all.push([charset,wrap,rows.length]);
    }
   }
   console.log('24 live configurations and native files',all);
   await page.keyboard.press('Escape');await modal.waitFor({state:'hidden'});
   await press(id('export-button'));await press(page.getByTitle('Undo'));
 }
 await paste(wide);await press(id('export-button'));await press(id('preview-svg'));
 await choose.nth(0).selectOption('extended');await choose.nth(1).selectOption('none');
 await page.evaluate(()=>document.fonts.ready);
 const fit=await modal.locator('svg').boundingBox(),outer=await stage.boundingBox();
 assert(fit.width<=outer.width&&fit.height<=outer.height);
 await press(modal.getByRole('button',{name:'100%'}));
 let larger=await modal.locator('svg').boundingBox();assert.equal(larger.width,1140);
 if(mobile) {
  console.log('initial stage',await stage.evaluate(s=>[s.scrollHeight,s.clientHeight,s.scrollWidth,s.clientWidth]));
  const cdp=await context.newCDPSession(page);
  const touch=async (type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
  await touch('touchStart',270,330);
  for(let i=1;i<=8;i++){await touch('touchMove',270-i*2,330-i*20);await page.waitForTimeout(40)}
  await touch('touchEnd');await cdp.detach();
 }else{
   await stage.focus();await page.keyboard.press('PageDown');await page.keyboard.press('ArrowRight');
 }
 await page.waitForFunction(()=>document.querySelector('dialog [role=region]').scrollTop>0);
 console.log('actual size, scrolled',width,await stage.evaluate(s=>[s.scrollWidth,s.scrollHeight,s.scrollLeft,s.scrollTop]));
 if(width===320)await shot(tag+'-wide');
 await press(modal.getByRole('button',{name:'fit'}));
 await page.waitForFunction(()=>document.querySelector('dialog [role=region]').scrollTop===0);
 assert.equal((await modal.locator('text').allTextContents()).join('\n'),wide);
 if(mobile){
   const [d]=await Promise.all([page.waitForEvent('download'),save.tap()]);assert((await d.path()).length);
 }
 console.log('PASS wide',width);
 }catch(e){await shot(tag+'-failure');throw e}
},[[1440,900],[320,480]]);
