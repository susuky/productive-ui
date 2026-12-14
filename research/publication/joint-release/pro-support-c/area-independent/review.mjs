import assert from 'node:assert/strict';
import {writeFile,readFile} from 'node:fs/promises';
import path from 'node:path';
process.env.WORK_PRODUCTS_OUTPUT_DIR='.artifacts/support-c/area-independent';
const {open,browser,server,origin,work,errors}=await import('../../../scripts/work-products/helpers.mjs');
const result={started:new Date().toISOString(),origin,scenarios:[],pageErrors:errors};
const projectKey='area-studio.notebook';
let current=null;
async function state(p){
 return p.evaluate(key=>{
  const polys=[...document.querySelectorAll('#board > g:first-of-type polygon')].map(n=>n.getAttribute('points').trim().split(/\s+/).map(q=>q.split(',').map(Number)));
  const area=ps=>Math.abs(ps.reduce((v,p,i)=>{const q=ps[(i+1)%ps.length];return v+p[0]*q[1]-p[1]*q[0]},0))/2;
  return {book:JSON.parse(localStorage.getItem(key)||'null'),shape:document.querySelector('#task').value,
   guess:document.querySelector('#guess').value,note:document.querySelector('#note').value,
   result:document.querySelector('#result').textContent,help:document.querySelector('#help').textContent,
   polygons:polys,total:polys.reduce((sum,ps)=>sum+area(ps),0),steps:document.querySelector('#summary').textContent,
   overflow:document.documentElement.scrollWidth-innerWidth,scrollY,focus:document.activeElement.id};
 },projectKey);
}
async function record(p,label){
 const value=await state(p);
 result.scenarios.at(-1).observations.push({label,...value});
 return value;
}
async function screen(p,name){await p.screenshot({path:path.join(work,name+'.png')});}
async function at(p,x,y){
 await p.locator('#board').scrollIntoViewIfNeeded();
 return p.locator('#board').evaluate((el,[x,y])=>{const m=el.getScreenCTM();return {x:m.a*x+m.c*y+m.e,y:m.b*x+m.d*y+m.f}},[x,y]);
}
async function tapGrid(p,x,y,touch=false){
 const a=await at(p,x,y);
 if(touch)await p.touchscreen.tap(a.x,a.y);else await p.mouse.click(a.x,a.y);
}
async function cut(p,a,b,touch=false){
 await p.locator('#cut').click();
 await tapGrid(p,...a,touch);await tapGrid(p,...b,touch);
}
async function drag(p,from,to){
 const a=await at(p,...from),b=await at(p,...to);
 await p.mouse.move(a.x,a.y);await p.mouse.down();await p.mouse.move(b.x,b.y,{steps:12});await p.mouse.up();
}
async function arrows(p,name,n,touch=false){
 for(let i=0;i<n;i++)if(touch)await p.getByRole('button',{name,exact:true}).tap();else await p.getByRole('button',{name,exact:true}).click();
}
async function exportFile(p,name){
 await p.locator('#files').click();const wait=p.waitForEvent('download');await p.locator('#transfer').click();
 const dl=await wait;const file=path.join(work,name);await dl.saveAs(file);return file;
}
async function importFile(p,file,accept=null){
 const dialogs=[];const handle=async d=>{dialogs.push({type:d.type(),message:d.message()});if(accept)await d.accept();else await d.dismiss()};
 p.on('dialog',handle);
 await p.locator('#files').click();const wait=p.waitForEvent('filechooser');await p.locator('#restore').click();
 const chooser=await wait;await chooser.setFiles(file);await p.waitForTimeout(150);
 p.off('dialog',handle);return dialogs;
}
async function scenario(name,fn){
 const item={name,observations:[],status:'running'};result.scenarios.push(item);
 try{await fn();item.status='passed'}
 catch(e){item.status='failed';item.error=e.stack;console.log('FAILED',name,e.message);if(current)await screen(current,name.replaceAll(' ','-')+'-failure').catch(()=>{})}
 console.log(name,item.status);
 await writeFile(path.join(work,'review-results.json'),JSON.stringify(result,null,2));
}
let transfer;
try{
 await scenario('desktop notebook lifecycle',async()=>{
  const p=current=await open('area-studio',1440,900);
  await record(p,'initial desktop');await screen(p,'desktop-initial');
  await p.locator('#note').fill('Prediction: 35. Rearranging preserves every square unit.');
  await p.locator('#guess').fill('30');await p.locator('#answer button').click();
  assert.match(await p.locator('#reply').textContent(),/Too small/);
  await cut(p,[4,7],[4,2]);
  let s=await record(p,'reverse-direction cut');assert.equal(s.polygons.length,2);assert.equal(s.total,35);
  const cutState=s.book.pages[0];
  await arrows(p,'Move right',2);
  s=await record(p,'overlap preview');assert.match(s.help,/Overlap/);assert.equal(s.book.pages[0].actions.length,1);
  await screen(p,'desktop-overlap-preview');
  await p.locator('#move').click();
  s=await record(p,'cancel pending move');assert.deepEqual(s.book.pages[0].actions,cutState.actions);
  await arrows(p,'Move right',7);
  s=await record(p,'seven-square arrow move');assert.equal(s.result,'Rectangle complete');assert.equal(s.book.pages[0].actions.length,2);
  await p.locator('#undo').click();s=await record(p,'undo movement');assert.equal(s.book.pages[0].actions.length,1);assert.equal(s.total,35);
  await drag(p,[2.6,6.2],[9.6,6.2]);
  s=await record(p,'drag replacement move');assert.equal(s.result,'Rectangle complete');
  await p.locator('#guess').fill('35');await p.locator('#answer button').click();assert.match(await p.locator('#reply').textContent(),/^Correct!/);
  await p.locator('#note').fill('35 = 7 × 5. I moved only the left triangle; no area was added.');
  const final=await record(p,'completed parallelogram');
  await p.locator('#task').selectOption('1');s=await record(p,'triangle starts separately');assert.equal(s.guess,'');assert.equal(s.note,'');assert.equal(s.polygons.length,1);
  await p.locator('#guess').fill('24');await p.locator('#note').fill('Triangle draft stays here.');
  await p.locator('#task').selectOption('0');s=await record(p,'return to saved parallelogram');
  assert.equal(s.result,'Rectangle complete');assert.equal(s.guess,'35');assert.equal(s.note,final.note);
  await p.locator('#reset').click();s=await record(p,'reset');assert.equal(s.polygons.length,1);assert.equal(s.note,'');
  await p.locator('#undo').click();s=await record(p,'undo reset');assert.deepEqual(s.book.pages[0],final.book.pages[0]);
  await p.reload();s=await record(p,'reload');assert.deepEqual(s.book.pages[0],final.book.pages[0]);assert.equal(s.result,'Rectangle complete');
  transfer=await exportFile(p,'own-parallelogram.json');assert.deepEqual(JSON.parse(await readFile(transfer,'utf8')),final.book.pages[0]);
  await screen(p,'desktop-completed');
 });
 await scenario('file transfer cancellation and recovery',async()=>{
  assert.ok(transfer);
  const p=current=await open('area-studio',1280,800);
  await p.locator('#task').selectOption('1');await p.locator('#note').fill('Second browser: keep this triangle.');await p.locator('#guess').fill('24');
  const dialogs=await importFile(p,transfer,true);assert.deepEqual(dialogs,[]);
  let s=await record(p,'import into a fresh notebook');assert.equal(s.result,'Rectangle complete');assert.equal(s.guess,'35');assert.equal(s.book.pages[1].note,'Second browser: keep this triangle.');
  await p.locator('#note').fill('A revision I do not want overwritten.');
  await p.locator('#task').selectOption('1');const before=await state(p);
  const cancel=await importFile(p,transfer,false);assert.equal(cancel.length,1);assert.match(cancel[0].message,/parallelogram/);
  s=await record(p,'cancel import from a different active question');assert.deepEqual(s.book,before.book);assert.equal(s.shape,'1');
  const accepted=await importFile(p,transfer,true);assert.equal(accepted.length,1);
  s=await record(p,'accept replacement of only the destination question');assert.equal(s.shape,'0');assert.equal(s.note,JSON.parse(await readFile(transfer,'utf8')).note);
  assert.equal(s.book.pages[1].note,'Second browser: keep this triangle.');
  await p.locator('#undo').click();s=await record(p,'undo imported final construction step');assert.equal(s.book.pages[0].actions.length,1);assert.equal(s.total,35);
  await p.reload();s=await record(p,'reopen imported and undone notebook');assert.equal(s.book.pages[0].actions.length,1);assert.equal(s.guess,'35');
  await p.locator('#task').selectOption('1');assert.equal(await p.locator('#note').inputValue(),'Second browser: keep this triangle.');
 });
 await scenario('keyboard triangle and canceled cut',async()=>{
  const p=current=await open('area-studio',1440,900);
  await p.locator('#task').selectOption('1');
  await p.locator('#board').focus();await p.locator('#board').press('Enter');
  await p.locator('#board').press('ArrowDown');await p.locator('#board').press('Escape');
  let s=await record(p,'escape an unfinished cut');assert.equal(s.book.pages[1].actions.length,0);
  await p.locator('#board').press('ArrowDown');await p.locator('#board').press('ArrowDown');await p.locator('#board').press('Enter');
  for(let i=0;i<4;i++)await p.locator('#board').press('ArrowRight');await p.locator('#board').press('Enter');
  s=await record(p,'keyboard horizontal cut');assert.equal(s.polygons.length,2);assert.equal(s.total,24);
  await p.locator('#turn').click();
  await p.locator('#board').focus();
  for(let i=0;i<4;i++)await p.locator('#board').press('ArrowRight');
  for(let i=0;i<3;i++)await p.locator('#board').press('ArrowDown');
  s=await record(p,'keyboard completed triangle');assert.equal(s.result,'Rectangle complete');
  await p.locator('#board').press('Control+z');s=await record(p,'keyboard undo');assert.notEqual(s.result,'Rectangle complete');assert.equal(s.total,24);
  for(let i=0;i<3;i++)await p.locator('#board').press('ArrowDown');
  assert.equal((await state(p)).result,'Rectangle complete');
  await p.locator('#guess').fill('24');await p.locator('#note').fill('The original base is 8; the rearranged height is 3.');
  await p.locator('#answer button').click();assert.match(await p.locator('#reply').textContent(),/^Correct!/);
  await screen(p,'triangle-keyboard-complete');
 });
 for(const [width,height] of [[320,480],[390,560]])await scenario('touch trapezoid '+width+'x'+height,async()=>{
  const p=current=await open('area-studio',width,height);
  await p.locator('#task').selectOption('2');
  await p.evaluate(()=>scrollTo(0,0));await screen(p,'mobile-'+width+'-initial');
  let s=await record(p,'short phone initial');assert.equal(s.overflow,0);
  await cut(p,[3,6],[3,4],true);await cut(p,[9,6],[9,4],true);
  s=await record(p,'two reverse-direction touch cuts');assert.equal(s.polygons.length,3);assert.equal(s.total,24);
  await p.locator('#turn').tap();await arrows(p,'Move up',2,true);await arrows(p,'Move left',1,true);
  await p.locator('[data-piece="1"]').tap();await p.locator('#turn').tap();await arrows(p,'Move up',2,true);await arrows(p,'Move right',1,true);
  s=await record(p,'touch completed trapezoid');assert.equal(s.result,'Rectangle complete');assert.equal(s.total,24);assert.equal(s.overflow,0);
  await p.locator('#guess').fill('24');await p.locator('#note').fill('Two corners fill the top gaps. The rectangle is 6 by 4.');
  await p.locator('#answer button').tap();assert.match(await p.locator('#reply').textContent(),/^Correct!/);
  await screen(p,'mobile-'+width+'-notebook');
  await p.locator('#task').selectOption('0');await p.locator('#task').selectOption('2');
  assert.equal((await state(p)).result,'Rectangle complete');
  await p.reload();s=await record(p,'phone reload');assert.equal(s.result,'Rectangle complete');assert.equal(s.guess,'24');assert.equal(s.overflow,0);
  await p.evaluate(()=>scrollTo(0,0));await screen(p,'mobile-'+width+'-completed');
  const out=await exportFile(p,'trapezoid-'+width+'.json');assert.equal(JSON.parse(await readFile(out,'utf8')).task,2);
 });
 await scenario('printed question solution and student work',async()=>{
  const p=current=await open('area-studio',1440,900);await importFile(p,transfer,true);
  await p.evaluate(()=>{window.__printCalls=0;window.print=()=>window.__printCalls++});
  for(const kind of ['question','solution','student']){
   await p.locator('#print').click();await p.locator('#'+kind).click();
   const content=await p.locator('#paper').textContent();
   assert.match(content,new RegExp(kind==='question'?'Question':kind==='solution'?'Worked solution':'My work'));
   if(kind==='student'){assert.match(content,/35 = 7 × 5/);assert.match(content,/My answer: 35/);assert.match(content,/Move B 7 right/)}
   else assert.doesNotMatch(content,/I moved only the left triangle/);
   await p.emulateMedia({media:'print'});await p.pdf({path:path.join(work,'independent-'+kind+'.pdf'),format:'A4',printBackground:true});await p.emulateMedia({media:'screen'});
   result.scenarios.at(-1).observations.push({kind,content});
  }
  assert.equal(await p.evaluate(()=>window.__printCalls),3);
  assert.equal((await state(p)).result,'Rectangle complete');
 });
 await scenario('different questions in two tabs',async()=>{
  const p=current=await open('area-studio',1440,900);
  await p.locator('#note').fill('Parallelogram in tab one.');
  const q=await p.context().newPage();await q.goto(origin+'/apps/area-studio/?shape=triangle');await q.locator('#note').fill('Triangle in tab two.');
  await p.locator('#guess').fill('35');
  await q.locator('#guess').fill('24');
  let s=await record(q,'two tabs saved different questions');assert.equal(s.book.pages[0].note,'Parallelogram in tab one.');assert.equal(s.book.pages[0].guess,'35');assert.equal(s.book.pages[1].note,'Triangle in tab two.');
  await p.locator('#task').selectOption('1');assert.equal(await p.locator('#note').inputValue(),'Triangle in tab two.');assert.equal(await p.locator('#guess').inputValue(),'24');
  await p.reload();s=await record(p,'switch and reopen');assert.equal(s.shape,'1');assert.equal(s.note,'Triangle in tab two.');
 });
}finally{
 result.finished=new Date().toISOString();
 await writeFile(path.join(work,'review-results.json'),JSON.stringify(result,null,2));
 console.log(JSON.stringify({scenarios:result.scenarios.map(s=>({name:s.name,status:s.status,error:s.error})),pageErrors:errors},null,2));
 await browser.close();await new Promise(resolve=>server.close(resolve));
}
