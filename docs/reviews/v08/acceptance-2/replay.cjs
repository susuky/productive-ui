#!/usr/bin/env node
// Replays the decisive acceptance-2 paths from observed browser controls.
// Run from the repository: node docs/reviews/v08/acceptance-2/replay.cjs [case]
// Cases: queue (default), repair, failure, sites, squoosh, atlas, kanso, all.
// Each run writes to replay-output/. Original review evidence is preserved.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../../../..');
const runtime=JSON.parse(fs.readFileSync(path.join(root,'docs/reviews/v08/acceptance-2-runtime.json'),'utf8'));
const out=path.join(__dirname,'replay-output');fs.mkdirSync(out,{recursive:true});
const base=runtime.staticBase,results=[];let browser;
const shot=(p,n)=>p.screenshot({path:path.join(out,n+'.jpg'),type:'jpeg',quality:82});
const record=(name,result)=>{results.push({name,result});console.log(name,JSON.stringify(result));};
async function isolated(options,fn){
 const context=await browser.newContext({viewport:{width:390,height:640},acceptDownloads:true,...options});
 const page=await context.newPage();page.setDefaultTimeout(10000);
 try{await fn(page,context);}finally{await context.close();}
}
async function download(page,control,name){
 const event=page.waitForEvent('download');await control.click();
 const d=await event;const file=path.join(out,name);await d.saveAs(file);return file;
}
function enteredWork(){
 const fixture=JSON.parse(fs.readFileSync(path.join(root,'docs/studies/repair-cafe/continued/entered-work.json'),'utf8'));
 fixture.origins.forEach(o=>o.origin=new URL(base).origin);return fixture;
}
async function queue(){
 for(const label of ['B','C','I','J'])await isolated({viewport:{width:1440,height:900}},async page=>{
  await page.goto(base+'reviews/v08/blind-queue/final-r2/'+label+'/');
  if(label==='J')await page.locator('#status-filter').selectOption({label:'Blocked'});
  else await page.getByRole('button',{name:/^Blocked/}).click();
  await page.locator('#search').fill('Billing');
  const row=page.getByRole('button',{name:/^Billing worker retry/});await row.click();
  await page.locator('#owner').focus();await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Tab');await shot(page,'queue-'+label+'-keyboard');
  await page.keyboard.press('Enter');await page.reload();
  assert.equal(await page.locator('#owner').inputValue(),'Mina');
  await page.setViewportSize({width:390,height:640});
  if(!(await page.locator('#owner').isVisible()))await row.click();
  await shot(page,'queue-'+label+'-phone');
  await page.locator('#back').click();assert.equal(await page.locator('#search').inputValue(),'Billing');
  await row.click();await page.locator('#archive').click();await shot(page,'queue-'+label+'-archived');
  await page.getByRole('button',{name:'Undo',exact:true}).click();await page.reload();
  const file=await download(page,page.locator('#export'),'queue-'+label+'.csv');
  const csv=fs.readFileSync(file,'utf8');assert.match(csv,/Mina/);assert.match(csv,/REL-107/);
  record('queue-'+label,{owner:'Mina',csvLines:csv.trim().split(/\r?\n/).length,csvScope:'actual downloaded file'});
 });
}
async function repair(injectFailure=false){
 for(const stage of ['evolved','continued'])await isolated({storageState:enteredWork()},async page=>{
  await page.goto(base+'studies/repair-cafe/'+stage+'/');
  if(stage==='continued'){
   await page.locator('button').filter({hasText:/^Notes/}).nth(3).click();
   await shot(page,'repair-'+stage+'-inline-note');await page.reload();
  }
  const edit=page.getByRole('button',{name:'Edit Chairs, stools & small fixes',exact:true});
  await edit.click();
  await page.getByRole('button',{name:/Move to 12:15/}).click();
  await page.getByRole('button',{name:'Save changes',exact:true}).click();await page.reload();
  const session=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('mend-saturday-plan-v1')).sessions.find(s=>s.id==='s4'));
  const moved=await session();assert.equal(moved.start,'12:15');assert.equal(moved.end,'13:30');
  assert.match(moved.notes,/13:15 collection/);
  await page.locator('#undo').click();await page.reload();
  assert.equal((await session()).start,'12:30');await edit.click();
  if(!(await page.locator('#notes').isVisible()))await page.locator('summary').filter({hasText:'Session details & notes'}).click();
  const original=await page.locator('#notes').inputValue(),draft=original+' Acceptance 2 runnable replay.';
  await page.locator('#notes').fill(draft);await page.locator('#notes').focus();
  await page.setViewportSize({width:390,height:360});await page.locator('#notes').scrollIntoViewIfNeeded();
  await shot(page,'repair-'+stage+'-short');
  let failure;
  if(injectFailure){
   await page.evaluate(()=>{
    window.ac2OriginalSet=Storage.prototype.setItem;window.ac2FailedWrites=0;
    Storage.prototype.setItem=function(k,v){
     if(k==='mend-saturday-plan-v1'){window.ac2FailedWrites++;throw new DOMException('Acceptance replay quota','QuotaExceededError');}
     return window.ac2OriginalSet.call(this,k,v);
    };
   });
   await page.getByRole('button',{name:'Save changes',exact:true}).click();await page.waitForTimeout(300);
   failure=await page.evaluate(()=>({
    attempts:window.ac2FailedWrites,draft:document.querySelector('#notes').value,
    saved:JSON.parse(localStorage.getItem('mend-saturday-plan-v1')).sessions.find(s=>s.id==='s4').notes
   }));
   assert.equal(failure.attempts,1);assert.equal(failure.draft,draft);assert.equal(failure.saved,original);
   await shot(page,'repair-'+stage+'-write-failure');
   await page.evaluate(()=>{Storage.prototype.setItem=window.ac2OriginalSet;});
  }
  await page.getByRole('button',{name:'Save changes',exact:true}).click();await page.reload();
  assert.equal((await session()).notes,draft);
  await page.setViewportSize({width:320,height:568});await shot(page,'repair-'+stage+'-320');
  for(const ext of ['html','csv']){
   const control=page.locator('#export-'+ext);
   if(!(await control.isVisible()))await page.locator('summary').filter({hasText:'Export'}).click();
   const file=await download(page,control,'repair-'+stage+'.'+ext);
   assert.match(fs.readFileSync(file,'utf8'),/Acceptance 2 runnable replay/);
  }
  record('repair-'+stage,{moved,restoredStart:'12:30',savedNote:draft,failure});
 });
}
async function sites(){
 await isolated({},async(page,context)=>{
  await page.goto(base);await context.grantPermissions(['clipboard-read','clipboard-write'],{origin:new URL(base).origin});
  await page.getByRole('button',{name:'Copy installation command',exact:true}).click();
  record('homepage-copy',await page.evaluate(()=>navigator.clipboard.readText()));
  await page.getByRole('button',{name:'02 Afterimage',exact:true}).focus();await page.keyboard.press('Enter');
  await page.waitForTimeout(600);await shot(page,'homepage-feature');
  await page.getByRole('button',{name:'01 Margin',exact:true}).click();
  await page.getByRole('link',{name:'Explore Margin, the working bookshop',exact:true}).click();
  await page.getByRole('button',{name:'Essays',exact:true}).click();
  await page.getByPlaceholder('Search title or author').fill('Mara');
  await page.getByRole('button',{name:'The Shape of a Quiet Day',exact:true}).click();await page.waitForTimeout(500);
  await page.getByRole('button',{name:'Save to reading list',exact:true}).click();await page.reload();await page.waitForTimeout(500);
  await page.getByRole('button',{name:'Close book details',exact:true}).click();
  await page.getByRole('button',{name:/^Reading list, /}).click();
  await page.getByRole('button',{name:'Remove The Shape of a Quiet Day from reading list',exact:true}).click();
  await shot(page,'margin-removed');await page.getByRole('button',{name:'Undo',exact:true}).click();await page.reload();
  await page.setViewportSize({width:320,height:568});
  await page.getByRole('button',{name:'The Shape of a Quiet Day',exact:true}).focus();await page.keyboard.press('Enter');
  await page.waitForTimeout(500);await shot(page,'margin-restored-detail');await page.keyboard.press('Escape');
  record('margin',{readingList:await page.getByRole('button',{name:/^Reading list, /}).getAttribute('aria-label')});
  await page.goto(base+'studies/festival/');await page.setViewportSize({width:390,height:640});
  await page.getByRole('button',{name:'Add to my day: The Shape of Everyday',exact:true}).click();
  await page.getByRole('button',{name:'Add to my day: Letters in Motion',exact:true}).click();
  await page.getByRole('button',{name:/^My day/}).click();await page.reload();await shot(page,'afterimage-overlap');
  await page.getByRole('button',{name:'Keep The Shape of Everyday',exact:true}).focus();await page.keyboard.press('Enter');
  await shot(page,'afterimage-resolved');await page.getByRole('button',{name:'Undo',exact:true}).click();await page.reload();
  await page.setViewportSize({width:320,height:568});await shot(page,'afterimage-undo-320');
  record('afterimage',await page.locator('body').innerText());
 });
}
async function squoosh(){
 for(const stage of ['before','after'])await isolated({viewport:{width:1440,height:900}},async page=>{
  await page.goto(runtime.squoosh[stage]);await page.getByRole('button',{name:/Large photo/}).click();
  await page.waitForTimeout(1600);await page.getByRole('button',{name:'Fit image',exact:true}).click();
  await shot(page,'squoosh-'+stage+'-desktop');await page.setViewportSize({width:390,height:640});
  await page.waitForTimeout(300);await shot(page,'squoosh-'+stage+'-phone');
  const phoneText=(await page.locator('body').innerText()).slice(0,250);
  await page.getByRole('button',{name:/Zoom .*edit zoom/}).click();
  await page.getByLabel('Zoom percentage').fill('50');await page.getByLabel('Zoom percentage').press('Enter');
  await page.setViewportSize({width:1440,height:900});await page.getByLabel('Resize',{exact:true}).focus();await page.keyboard.press('Space');
  await page.locator('input[name=width]').fill('1280');await page.locator('input[name=width]').press('Tab');
  await page.locator('input[type=number]').last().fill('60');await page.locator('input[type=number]').last().press('Tab');
  await page.waitForTimeout(2200);await shot(page,'squoosh-'+stage+'-configured');
  const file=await download(page,page.locator('a[download]').last(),'squoosh-'+stage+'.jpg'),bytes=fs.readFileSync(file);
  const decoded=await page.evaluate(async b64=>{
   const blob=await fetch('data:image/jpeg;base64,'+b64).then(r=>r.blob()),im=await createImageBitmap(blob);
   return{width:im.width,height:im.height};
  },bytes.toString('base64'));
  assert.equal(decoded.width,1280);assert.equal(decoded.height,857);
  record('squoosh-'+stage,{phoneText,...decoded,bytes:bytes.length});
 });
}
async function atlas(){
 await isolated({storageState:runtime.atlas.storageState,locale:runtime.atlas.locale,timezoneId:runtime.atlas.timezone},async page=>{
  await page.clock.install({time:new Date(runtime.atlas.clock)});await page.goto(runtime.atlas.trainingUrl);
  const field=page.getByLabel('第 4 組總重量 kg',{exact:true}).first();await field.focus();
  const value=await field.inputValue();await page.setViewportSize({width:390,height:360});
  await page.keyboard.press('End');if(value){await page.keyboard.press('Backspace');await page.keyboard.insertText(value.slice(-1));}
  await shot(page,'atlas-active-short');
  record('atlas-active-short',await field.evaluate(el=>({label:el.getAttribute('aria-label'),rect:el.getBoundingClientRect().toJSON(),value:el.value})));
 });
}
async function kanso(){
 await isolated({},async page=>{
  const url=new URL(runtime.kanso.url);url.search='?note=v08-canvas';await page.goto(url.href);
  await page.getByRole('button',{name:'開啟原筆記',exact:true}).click();
  await page.locator('[contenteditable=true]').focus();await page.keyboard.press('Control+End');
  await page.setViewportSize({width:390,height:360});await page.keyboard.press('ArrowLeft');await page.keyboard.press('ArrowRight');
  await page.goBack();await page.reload();await page.waitForTimeout(600);
  await page.setViewportSize({width:390,height:640});await shot(page,'kanso-canvas-short-to-tall');
  record('kanso-canvas',{url:page.url(),sourceControls:await page.getByRole('button',{name:'開啟原筆記',exact:true}).count()});
 });
}
(async()=>{
 const mode=process.argv[2]||'queue',cases={queue,repair,failure:()=>repair(true),sites,squoosh,atlas,kanso};
 if(mode!=='all'&&!cases[mode])throw new Error('Use queue, repair, failure, sites, squoosh, atlas, kanso, or all');
 browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{for(const name of mode==='all'?Object.keys(cases):[mode])await cases[name]();}
 finally{await browser.close();fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(results,null,2)+'\n');}
})().catch(e=>{console.error(e);process.exitCode=1;});
