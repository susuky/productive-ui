import fs from 'node:fs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import {enlargeText,observeEnlargedText} from '../after/scripts/text-enlargement.mjs';
import {auditInterface} from '../after/scripts/audit-interface.mjs';
const root='/home/nvidia/ping/productive-ui',out=root+'/evidence/v08/skill-refinement-359/text200-complete';
fs.mkdirSync(out,{recursive:true});
const input=JSON.parse(fs.readFileSync(root+'/.artifacts/skill-refinement-359/original-full-day-with-pending.json','utf8'));
const browser=await chromium.connectOverCDP('http://127.0.0.1:26969');
const results=[];
const observe=page=>page.evaluate(()=>{
 const editor=document.querySelector('#note-editor'),svg=document.querySelector('#plot');
 const axes=[...svg.querySelectorAll('text')].map(e=>({text:e.textContent,font:getComputedStyle(e).fontSize,rect:e.getBoundingClientRect().toJSON()}));
 const times=axes.filter(e=>e.text.includes(':')),overlaps=[];
 for(let i=0;i<times.length;i++)for(let j=i+1;j<times.length;j++){const a=times[i].rect,b=times[j].rect;if(a.x<b.right&&a.right>b.x&&a.y<b.bottom&&a.bottom>b.y)overlaps.push([times[i].text,times[j].text]);}
 return {state:window.soundingsSnapshot(),editorValue:editor.value,editorFont:getComputedStyle(editor).fontSize,viewport:{width:innerWidth,height:innerHeight,dpr:devicePixelRatio},documentWidth:document.documentElement.scrollWidth,axes,axisOverlaps:overlaps,svg:svg.getBoundingClientRect().toJSON(),controls:[...document.querySelectorAll('button')].filter(e=>e.checkVisibility()).map(e=>({text:e.textContent,name:e.getAttribute('aria-label'),rect:e.getBoundingClientRect().toJSON(),font:getComputedStyle(e).fontSize})),textarea:{scrollTop:editor.scrollTop,scrollHeight:editor.scrollHeight,clientHeight:editor.clientHeight}};
});
try {
for(const width of [390,320])for(const includeRoot of [true,false]){
 const name=width+'-'+(includeRoot?'root':'fixed-root'),context=await browser.newContext({viewport:{width,height:844},hasTouch:true});
 const item={name,width,includeRoot};results.push(item);
 try {
  const page=await context.newPage();await page.goto('http://127.0.0.1:26960/soundings-after/');
  await page.waitForFunction(()=>window.soundingsSnapshot);
  await page.locator('[data-id="obs-1235"]').tap();await page.getByRole('button',{name:'Edit note',exact:true}).tap();
  const beforeValue=await page.locator('#note-editor').inputValue();
  item.before=await observe(page);
  item.scale=await page.evaluate(enlargeText,{factor:2,includeRoot});
  await page.locator('#note-editor').scrollIntoViewIfNeeded();
  item.enlarged=await observe(page);
  await page.screenshot({path:out+'/'+name+'-editor.png',fullPage:true});
  item.renderedAudit=await page.evaluate(auditInterface,{root:'body'});
  item.axe=await new AxeBuilder({page}).analyze();
  const next=beforeValue+'\nLarge-text handover: retain all paragraphs and the original reading.\n放大閱讀後儲存：保留完整交班內容。\n';
  await page.locator('#note-editor').press('Control+End');await page.keyboard.insertText(next.slice(beforeValue.length));
  assert.equal(await page.locator('#note-editor').inputValue(),next);
  await page.getByRole('button',{name:'Save note',exact:true}).tap();
  item.saved=await observe(page);
  assert.equal(item.saved.state.data.records.find(r=>r.id==='obs-1235').note,next);
  assert.deepEqual(item.saved.state.drafts,input.drafts);
  item.scaleAfterSave=await page.evaluate(observeEnlargedText,'after-save');
  await page.reload();await page.waitForFunction(()=>window.soundingsSnapshot);
  item.reloaded=await observe(page);
  assert.equal(item.reloaded.state.data.records.find(r=>r.id==='obs-1235').note,next);
  assert.deepEqual(item.reloaded.state.drafts,input.drafts);
  item.fullValueSaveReload=true;
  assert.equal(item.scale.complete,true);
  assert.equal(item.scaleAfterSave.complete,true);
  item.pageFits=item.enlarged.documentWidth<=width;
  item.axesFit=item.enlarged.axisOverlaps.length===0&&item.enlarged.axes.every(x=>x.rect.x>=item.enlarged.svg.x-1&&x.rect.right<=item.enlarged.svg.right+1);
 }catch(error){item.error=error.stack;}
 finally{await context.close();}
}
fs.writeFileSync(out+'/results.json',JSON.stringify({input,results},null,2));
console.log(JSON.stringify(results.map(x=>({name:x.name,fullValueSaveReload:x.fullValueSaveReload,pageFits:x.pageFits,axesFit:x.axesFit,scaleComplete:x.scale?.complete,added:x.scale?.addedCount,errors:x.error,axeViolations:x.axe?.violations.map(v=>v.id),renderedFindings:x.renderedAudit?.findings})),null,2));
if(results.some(x=>x.error||!x.pageFits||!x.axesFit))process.exitCode=1;
}finally{await browser.close();}
