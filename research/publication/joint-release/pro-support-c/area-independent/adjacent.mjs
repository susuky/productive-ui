import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import path from 'node:path';
process.env.WORK_PRODUCTS_OUTPUT_DIR='.artifacts/support-c/area-independent';
const {open,browser,server,work,errors}=await import('../../../scripts/work-products/helpers.mjs');
const result={started:new Date().toISOString(),checks:[],pageErrors:errors};
let p;
const state=()=>p.evaluate(()=>({book:JSON.parse(localStorage.getItem('area-studio.notebook')),help:document.querySelector('#help').textContent,result:document.querySelector('#result').textContent,polygons:[...document.querySelectorAll('#board > g:first-of-type polygon')].map(el=>el.getAttribute('points'))}));
async function click(x,y){
 await p.locator('#board').scrollIntoViewIfNeeded();
 const a=await p.locator('#board').evaluate((el,[x,y])=>{const m=el.getScreenCTM();return {x:m.a*x+m.c*y+m.e,y:m.b*x+m.d*y+m.f}},[x,y]);
 await p.mouse.click(a.x,a.y);
}
try{
 p=await open('area-studio',1440,900);
 await click(4,2);await click(4,7);
 await p.locator('#guess').fill('35');await p.locator('#note').fill('Offline draft: I will slide the left triangle next.');
 await p.reload();
 const before=await state();
 await p.context().setOffline(true);await p.reload();
 const after=await state();assert.deepEqual(after.book,before.book);assert.equal(after.polygons.length,2);
 for(let i=0;i<7;i++)await p.getByRole('button',{name:'Move right',exact:true}).click();
 assert.equal((await state()).result,'Rectangle complete');
 await p.locator('#note').fill('Offline solved: 7 × 5 = 35.');
 await p.locator('#task').selectOption('1');await p.locator('#guess').fill('24');await p.locator('#note').fill('Triangle can also save offline.');
 await p.reload();assert.equal((await state()).book.pages[1].note,'Triangle can also save offline.');
 await p.locator('#task').selectOption('0');assert.equal((await state()).result,'Rectangle complete');
 result.checks.push({name:'offline reopen, edit, save, switch, reopen',status:'passed',state:await state()});
 await p.context().setOffline(false);
 await p.evaluate(()=>{window.__printCalls=0;window.print=()=>window.__printCalls++});
 for(const [task,name,area] of [[0,'parallelogram',35],[1,'triangle',24],[2,'trapezoid',24]]){
  await p.locator('#task').selectOption(String(task));
  for(const kind of ['question','solution']){
   await p.locator('#print').click();await p.locator('#'+kind).click();
   const sheet=await p.locator('#paper').evaluate(el=>({text:el.textContent,areas:[...el.querySelectorAll('svg')].map(svg=>[...svg.querySelectorAll('polygon')].reduce((total,poly)=>{const v=poly.getAttribute('points').split(' ').map(x=>x.split(',').map(Number));return total+Math.abs(v.reduce((s,a,i)=>{const b=v[(i+1)%v.length];return s+a[0]*b[1]-a[1]*b[0]},0))/2},0)),labels:[...el.querySelectorAll('svg')].map(svg=>[...svg.querySelectorAll('.letter')].map(x=>x.textContent))}));
   assert.ok(sheet.areas.every(a=>Math.abs(a-area)<1e-8));
   assert.equal(sheet.areas.length,kind==='question'?1:2);
   if(kind==='solution')assert.match(sheet.text,new RegExp('= '+area+' square units'));
   await p.emulateMedia({media:'print'});
   await p.pdf({path:path.join(work,name+'-'+kind+'.pdf'),format:'A4',printBackground:true});
   await p.emulateMedia({media:'screen'});
   result.checks.push({name:name+' '+kind,status:'passed',sheet});
  }
 }
 // A live pointer drag followed by Escape and release.
 await p.locator('#task').selectOption('0');
 await p.locator('#undo').click(); // returns B to the left of the initial parallelogram.
 await p.locator('[data-piece="1"]').click();
 const beforeEscape=await state();
 await p.locator('#board').scrollIntoViewIfNeeded();
 const pts=await p.locator('#board').evaluate(el=>{const m=el.getScreenCTM();return [[2.6,6.2],[9.6,6.2]].map(([x,y])=>({x:m.a*x+m.c*y+m.e,y:m.b*x+m.d*y+m.f}))});
 await p.mouse.move(pts[0].x,pts[0].y);await p.mouse.down();await p.mouse.move(pts[1].x,pts[1].y,{steps:8});
 await p.keyboard.press('Escape');
 await p.screenshot({path:path.join(work,'escape-during-drag.png')});
 const afterEscape=await state();
 await p.mouse.up();const afterRelease=await state();
 result.checks.push({name:'Escape during live move drag',before:beforeEscape,afterEscape,afterRelease,canceled:afterRelease.book.pages[0].actions.length===beforeEscape.book.pages[0].actions.length});
 await p.screenshot({path:path.join(work,'escape-then-release.png')});
} catch(e) {result.error=e.stack;console.log(e.stack)}
finally{
 result.finished=new Date().toISOString();
 await writeFile(path.join(work,'adjacent-results.json'),JSON.stringify(result,null,2));
 console.log(JSON.stringify(result,null,2));
 await browser.close();await new Promise(resolve=>server.close(resolve));
}
