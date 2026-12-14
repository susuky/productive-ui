import {run} from './tools.mjs';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const which=process.argv[2]||'trial';
const examples=await Promise.all(['breakwater','dusk'].map(async id=>JSON.parse(await readFile('input/inputs/'+id+'.json','utf-8'))));
const [b,d]=examples;
const text=(p,s)=>p.locator(s).innerText();
const check=async(p,s,re)=>assert.match(await text(p,s),re);
const click=(p,s)=>p.locator(s).click();
const tap=(p,s)=>p.locator(s).tap();
const fill=(p,s,v)=>p.locator(s).fill(String(v));
const file=async (p,dest,mob=false)=>{
  const promise=p.waitForEvent('download');
  if(mob){await tap(p,'#share');await tap(p,'#download');await tap(p,'#close')}
  else await click(p,'#export');
  const transfer=await promise;
  await transfer.saveAs('output/'+which+dest+'.json');
  return JSON.parse(await readFile('output/'+which+dest+'.json','utf-8'))
};
const put=async(p,doc)=>p.locator('#file').setInputFiles({name:'new.json',mimeType:'application/json',buffer:Buffer.from(doc)});
const reload=async p=>{await p.reload();await p.locator('.stripe').first().waitFor()};
let errors=0;
async function branch(open,w,h,fn){
 const p=await open(w,h);
 await p.waitForSelector('.stripe');
 try{await fn(p);console.log('PASS',fn.name)}
 catch(error){console.log('FAIL',fn.name,String(error.stack));await p.screenshot({path:'output/'+which+'-failed-'+fn.name+'.png'});errors++}
 finally{await p.context().close()}
}
await run(async open=>{
 let doc;
 await branch(open,1440,900,async function desktop(p){
  await check(p,'#metrics',/224 ends/);
  await check(p,'#report',/3.20 m short/);
  await p.keyboard.press('Tab');
  assert.equal(await p.evaluate(()=>document.activeElement.id),'plans');
  await p.keyboard.press('Enter');
  await p.keyboard.press('Escape');
  assert.equal(await p.evaluate(()=>document.activeElement.id),'plans');
  assert.deepEqual(await file(p,'-default'),b);
  await click(p,'#one');
  await check(p,'#scale',/7 cm/);
  await click(p,'#sample');
  await click(p,'#stripe-2 .pick');
  await click(p,'[data-code=I09]');
  await check(p,'#report',/29.60 m left/);
  await click(p,'#stripe-2 [data-act=up]');
  await click(p,'#stripe-1 [data-act=more]');
  await click(p,'#duplicate');
  await fill(p,'#stripe-2 input',11);
  await p.keyboard.press('Enter');
  await click(p,'#repeat [data-act=dec]');
  await click(p,'#setup');
  for(const [k,v] of Object.entries({name:'舟 · Indigo & Clay',pieces:2,clothCm:50,loomCm:35,takeUpPct:10,gapCm:1,endsPerCm:6.5})){
    await fill(p,'[name="'+k+'"]',v);
  }
  await click(p,'button[type=submit]');
  await check(p,'#metrics',/146 cm/);
  const expected={...b,name:'舟 · Indigo & Clay',pieces:2,clothCm:50,loomCm:35,takeUpPct:10,gapCm:1,endsPerCm:6.5,repeat:3,stripes:[b.stripes[0],{yarn:'I09',ends:4},{yarn:'I09',ends:11},b.stripes[1],...b.stripes.slice(3)]};
  doc=await file(p,'-edited');
  assert.deepEqual(doc,expected);
  await click(p,'#undo');await click(p,'#undo');await click(p,'#undo');
  await check(p,'#job',/Breakwater/);
  assert.equal(await p.locator('#stripe-2 input').inputValue(),'4');
  await click(p,'#plans');await click(p,'[data-record="1"]');
  await check(p,'#metrics',/210 cm/);
  assert.deepEqual(await file(p,'-dusk'),d);
  await click(p,'#stripe-0 [data-act=inc]');
  await click(p,'#plans');await click(p,'[data-record="0"]');
  await reload(p);
  await p.keyboard.press('Control+Shift+z');
  await click(p,'#redo');await click(p,'#redo');
  assert.deepEqual(await file(p,'-redo'),doc);
  await click(p,'#sheet');
  await p.pdf({path:'output/'+which+'-sheet.pdf',format:'A4'});
  await p.keyboard.press('Escape');
  await click(p,'#full');
  await p.screenshot({path:'output/'+which+'-active.png'});
 });
 await branch(open,320,480,async function touch(p){
   await tap(p,'#plans');
   await put(p,JSON.stringify(doc||d));
   await p.locator('#panel').waitFor({state:'hidden'});
   assert.deepEqual(await file(p,'-receiving',true),doc||d);
   await tap(p,'#zoom');
   await tap(p,'#add');
   await fill(p,'#newEnds','9');
   await tap(p,'[data-code=S08]');
   const last=p.locator('.stripe').last();
   assert.equal(await last.locator('input').inputValue(),'9');
   await last.locator('[data-act=more]').tap();
   await tap(p,'#earlier');await tap(p,'#close');
   await tap(p,'#undo');
   assert.match(await last.innerText(),/S08/);
   await last.locator('[data-act=more]').tap();
   await tap(p,'#remove');
   await reload(p);
   assert.deepEqual(await file(p,'-corrected',true),doc||d);
   await tap(p,'#config');
   await fill(p,'[name=repeat]','0');
   await tap(p,'button[type=submit]');
   await check(p,'#outcome',/whole number/);
   await fill(p,'[name=repeat]',5);
   await tap(p,'button[type=submit]');
   await tap(p,'#stockTab');await tap(p,'#editTab');
   await tap(p,'#share');await tap(p,'#winding');
   await check(p,'.paper',/5 passes/);
   await p.locator('#printAction').scrollIntoViewIfNeeded();
   await p.screenshot({path:'output/'+which+'-winding.png'});
 });
 await branch(open,390,640,async function create(p){
   await tap(p,'#plans');await tap(p,'#new');
   await fill(p,'#name','Coastal');
   await tap(p,'button[type=submit]');
   await tap(p,'#stripe-0 .pick');
   await tap(p,'[data-code=F04]');
   await tap(p,'#stripe-0 [data-act=more]');await tap(p,'#insert');
   await tap(p,'[data-code=F04]');
   await tap(p,'#undo');await tap(p,'#redo');
   const saved=await file(p,'-new',true);
   assert.deepEqual(saved.stripes,[{yarn:'F04',ends:12},{yarn:'F04',ends:4}]);
   await tap(p,'#plans');
   for(const bad of ['{',JSON.stringify({...b,stripes:[]}),JSON.stringify({...b,stripes:[{yarn:'A01',ends:1}]}),JSON.stringify({...b,repeat:1.1}),JSON.stringify({...b,stripes:[{yarn:'I07',ends:0}]}),JSON.stringify({...b,schema:'wrong'})]){
    await put(p,bad);
    await p.locator('#content [role=alert]:not(:empty)').waitFor();
    await p.waitForTimeout(60);
    console.log('Rejected:',await text(p,'#content [role=alert]'));
   }
   await tap(p,'#close');await reload(p);
   assert.deepEqual(await file(p,'-intact',true),saved);
 });
 await branch(open,1440,900,async function failedSave(p){
   await p.evaluate(()=>{window.real=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error('disk full')}});
   await click(p,'#stripe-0 [data-act=inc]');
   await check(p,'#warning',/aren’t saved/);
   await p.evaluate(()=>{Storage.prototype.setItem=window.real});
   await click(p,'#retry');await reload(p);
   assert.equal(await p.locator('#stripe-0 input').inputValue(),'15');
 });
});
process.exitCode=errors?1:0;
