const {chromium}=require('playwright');
const fs=require('fs'),path=require('path'),readline=require('readline');
const dir=path.resolve('evidence/v08/plain-brief-photo-refinement-1');
const inputBackup=path.join(dir,'input-backup.json');
const fixture=JSON.parse(fs.readFileSync(inputBackup,'utf8')).projects.find(p=>p.title.startsWith('霧港山徑'));
const baseURL='http://127.0.0.1:5840/studies/plain-brief-photo/initial/app/';
const afterURL='http://127.0.0.1:5840/studies/plain-brief-photo/refinement-1/app/';
const log=x=>fs.appendFileSync(path.join(dir,'operations.jsonl'),JSON.stringify({at:new Date().toISOString(),...x})+'\n');
let browser,contexts=[],page;
(async()=>{
 browser=await chromium.launch({headless:true});
 async function openApp(label,url,touch=false){
  const context=await browser.newContext({viewport:{width:1440,height:1000},hasTouch:touch,isMobile:touch,deviceScaleFactor:1,acceptDownloads:true});contexts.push(context);
  await context.addInitScript(()=>{
   let serial=0;const ids=new WeakMap();
   const emit=x=>console.debug('__PHOTO_WRITE__'+JSON.stringify({at:Date.now(),...x}));
   const original=IDBDatabase.prototype.transaction;
   IDBDatabase.prototype.transaction=function(...args){const tx=original.apply(this,args);if(tx.mode==='readwrite'){const id=++serial;ids.set(tx,id);emit({phase:'transaction-created',id,db:this.name});tx.addEventListener('complete',()=>emit({phase:'transaction-complete',id}));tx.addEventListener('abort',()=>emit({phase:'transaction-abort',id,error:tx.error?.name}));}return tx;};
   const put=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(value,...args){if(value?.projects){const p=value.projects.find(x=>x.title?.startsWith('霧港山徑'));if(p)emit({phase:'put',id:ids.get(this.transaction),stage:p.stage,feedback:p.feedback.map(f=>({id:f.id,done:f.done})),photos:p.photos.length,deliveries:p.deliveries.length});}return put.call(this,value,...args);};
   const commit=IDBTransaction.prototype.commit;IDBTransaction.prototype.commit=function(...args){emit({phase:'commit-called',id:ids.get(this)});return commit.apply(this,args);};
  });
  const p=await context.newPage();p.setDefaultTimeout(7000);
  p.on('console',m=>{if(m.text().startsWith('__PHOTO_WRITE__'))log({type:'storage',label,event:JSON.parse(m.text().slice(15))});else if(m.type()==='error')log({type:'console-error',label,text:m.text()});});
  p.on('pageerror',e=>log({type:'pageerror',label,error:String(e)}));
  await p.goto(url);await p.locator('.project-row').first().waitFor();
  return {context,page:p};
 }
 async function importFixture(p,touch=false){
  const act=async l=>touch?l.tap():l.click();
  await act(p.locator('summary[aria-label="資料選單"]'));
  const fc=p.waitForEvent('filechooser');await act(p.getByRole('button',{name:'匯入備份',exact:true}));await(await fc).setFiles(inputBackup);
  await act(p.getByRole('button',{name:'匯入 5 件',exact:true}));await p.evaluate(()=>saveQueue);await p.locator('#form-dialog').waitFor({state:'hidden'});
  await act(p.getByRole('button',{name:/^霧港山徑・夏季旅宿/}));if(await p.getByRole('button',{name:'關閉訊息',exact:true}).count())await act(p.getByRole('button',{name:'關閉訊息',exact:true}));
 }
 async function capture(p,name){await p.screenshot({path:path.join(dir,name+'.png'),fullPage:true});await p.screenshot({path:path.join(dir,name+'-viewport.png')});const text=await p.locator('body').innerText();fs.writeFileSync(path.join(dir,name+'.txt'),text);return {name,url:p.url(),text};}
 async function settled(p){await p.evaluate(()=>saveQueue);}
 async function projectState(p){return p.evaluate(id=>{const p=state.projects.find(x=>x.id===id);return p&&{id:p.id,title:p.title,client:p.client,due:p.due,stage:p.stage,photos:p.photos.map(i=>({id:i.id,name:i.name,bytes:i.bytes,type:i.type})),feedback:p.feedback.map(f=>({id:f.id,photoId:f.photoId,text:f.text,done:f.done})),deliveries:p.deliveries.map(d=>({id:d.id,title:d.title,notes:d.notes,photoIds:d.photos.map(i=>i.id),deliveredAt:d.deliveredAt}))}},fixture.id);}
 async function doubleFonts(p,name){const data=await p.evaluate(()=>{const es=Array.from(document.querySelectorAll('*'));const before=es.map((e,index)=>({index,tag:e.tagName,id:e.id,class:e.getAttribute('class'),fontPx:parseFloat(getComputedStyle(e).fontSize),text:(e.innerText||'').slice(0,160),rect:e.getBoundingClientRect().toJSON()}));es.forEach((e,i)=>e.style.setProperty('font-size',before[i].fontPx*2+'px','important'));return {viewport:{width:innerWidth,height:innerHeight},before,after:es.map((e,index)=>({index,fontPx:parseFloat(getComputedStyle(e).fontSize),rect:e.getBoundingClientRect().toJSON()})),documentWidth:document.documentElement.scrollWidth,bodyWidth:document.body.scrollWidth};});fs.writeFileSync(path.join(dir,name+'-fonts.json'),JSON.stringify(data,null,2));await capture(p,name);return {count:data.before.length,exactDouble:data.before.filter((e,i)=>Math.abs(e.fontPx*2-data.after[i].fontPx)<.01).length,width:data.documentWidth,viewport:data.viewport};}
 console.log(JSON.stringify({ready:true,dir,fixtureId:fixture.id}));
 const rl=readline.createInterface({input:process.stdin,crlfDelay:Infinity});
 for await(const line of rl){let req;try{req=JSON.parse(line);log({type:'attempt',id:req.id,code:req.code});const result=await eval('(async()=>{'+req.code+'})()');log({type:'result',id:req.id,result});console.log(JSON.stringify({id:req.id,ok:true,result}));}catch(e){log({type:'failure',id:req?.id,error:String(e),stack:e.stack});console.log(JSON.stringify({id:req?.id,ok:false,error:String(e)}));}}
 for(const context of contexts)await context.close().catch(()=>{});await browser.close();log({type:'closed'});console.log(JSON.stringify({closed:true}));
})().catch(e=>{log({type:'fatal',error:String(e)});console.error(e);process.exit(1)});
