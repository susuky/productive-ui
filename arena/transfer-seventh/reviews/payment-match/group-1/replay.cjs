'use strict';
const {start,aliases,viewports,root,write}=require('./env.cjs');
const fs=require('node:fs'),path=require('node:path');
const out=path.join(__dirname,process.argv[3]||('replay-'+Date.now()));
const requested=(process.argv[4]||aliases.join(',')).split(',');
const branches=['main','receipt-limit','invoice-limit','amount','keyboard','touch390','touch320'];
const subset=(process.argv[5]||branches.join(',')).split(',');
let statuses=[];
const stamp=()=>new Date().toISOString();
const conf={
 W18:{menu:'#filesToggle',save:'#save',csv:'#csv',open:'#open',submit:'.allocate',undo:'#undo',r:'#pickReceipt',i:'#pickInvoice'},
 W02:{menu:'#files',save:'[data-file=json]',csv:'[data-file=csv]',open:'[data-file=open]',submit:'#allocate',undo:'#undo',r:'#showReceipts',i:'#showInvoices'},
 W26:{menu:'[data-action=files]',save:'[data-action=download]',csv:'[data-action=csv]',open:'[data-action=open]',submit:'#submit',undo:'[data-action=undo]',r:'[data-action=receipts]',i:'[data-action=invoices]'},
 W27:{menu:'#files',save:'#download',csv:'#csv',open:'#open',submit:'#allocate',undo:'#undo',r:'#tab-receipt',i:'#tab-invoice'}
};
const key='keyboard', numeric=n=>Math.floor(n/100)+'.'+String(n%100).padStart(2,'0');
async function run(env,alias,branch){
 const {open,origin,errors,blocked,version}=env,d=conf[alias];
 const size=viewports[branch==='touch390'?1:branch==='touch320'?2:0];
 const phone=size[0]<500,keys=branch===key;
 const dir=path.join(out,alias,branch);fs.mkdirSync(dir,{recursive:true});
 const file=s=>path.join(dir,s),trace={alias,branch,startedAt:stamp(),version,origin,size,clients:[],events:[],captures:[],downloads:[]};
 const record=(kind,props={})=>trace.events.push({kind,at:stamp(),...props});
 const errorIndex=errors.length,blockedIndex=blocked.length;
 let page,ctx,who,session,phase=branch,serial=0;
 const loc=s=>page.locator(s+':visible').first();
 const row=id=>'button[data-'+(alias==='W27'?'key':'id')+'="'+id+'"]';
 const query=side=>'input[type=search][aria-label="Search '+side+'"]';
 async function monitor(){
  page.setDefaultTimeout(2500);
  if(phone){
   session=await ctx.newCDPSession(page);
   page.on('console',m=>{if(m.text().startsWith('__OBS__'))record('event',JSON.parse(m.text().slice(7)))});
   await page.evaluate(()=>{
    for(const name of ['touchstart','touchmove','touchend','touchcancel','pointerdown','pointerup','pointercancel']){
     document.addEventListener(name,e=>{
      const p=e.changedTouches?.[0]||e,t=e.target.closest('button,input,select')||e.target;
      console.debug('__OBS__'+JSON.stringify({type:e.type,trusted:e.isTrusted,t:e.timeStamp,x:p.clientX,y:p.clientY,scrollY,tag:t.tagName,id:t.id,ref:t.dataset.id||t.dataset.key||t.dataset.action,label:(t.getAttribute('aria-label')||t.innerText||'').slice(0,140)}))
     },{passive:true,capture:true})
    }
   });
  }
  await page.waitForSelector(row('PAY-902'),{state:'attached'});
  await page.waitForTimeout(145);
 }
 async function fresh(name){
  if(ctx)await ctx.close();
  who=name;const client=await open(alias,size,name);
  page=client.page;ctx=client.context;
  trace.clients.push({startedAt:stamp(),name,config:client.opts,actual:client.observed});
  record('new-context',{who,url:page.url()});
  await monitor();
 }
 async function reopen(){
  const url=page.url();await page.waitForTimeout(500);
  await page.close();record('closed-tab',{who,url});
  page=await ctx.newPage();who='same-context-new-tab';
  page.on('pageerror',e=>errors.push({alias,size,who,error:e.message}));
  page.on('console',s=>{if(s.type()==='error')errors.push({alias,size,who,error:s.text()})});
  await page.goto(url);await page.evaluate(()=>document.fonts.ready);
  record('opened-tab',{who,url,actual:await page.evaluate(()=>[innerWidth,innerHeight,visualViewport.scale])});await monitor()
 }
 async function snap(name,wait=60){
  phase=name;
  await page.waitForTimeout(wait);
  const o=await page.evaluate(()=>{
   const a=document.activeElement;
   const ids=Array.from(document.querySelectorAll('button,input[type=search],input#amount,select')).filter(t=>t.getClientRects().length).map(t=>({
    id:t.id,ref:t.dataset.id||t.dataset.key||t.dataset.action||t.dataset.file,label:t.getAttribute('aria-label'),text:t.innerText,pressed:t.getAttribute('aria-pressed'),value:t.matches('input,select')?t.value:undefined,disabled:t.disabled,focus:t===a
   }));
   return {width:innerWidth,height:innerHeight,scale:visualViewport.scale,scrollY,text:document.body.innerText,controls:ids}
  });
  await page.screenshot({path:file(name+'.png')});
  write(file(name+'.ui.json'),{at:stamp(),who,wait,...o});
  trace.captures.push(name);record('screenshot',{name,wait});
 }
 async function describe(){
  return page.evaluate(()=>{
   const t=document.activeElement,c=getComputedStyle(t),r=t.getBoundingClientRect();
   return {tag:t.tagName,id:t.id,ref:t.dataset.id||t.dataset.key||t.dataset.action||t.dataset.file,focusVisible:t.matches(':focus-visible'),outline:c.outline,shadow:c.boxShadow,wrapper:getComputedStyle(t.parentElement||t).boxShadow,x:r.x,y:r.y,text:(t.getAttribute('aria-label')||t.innerText||'').slice(0,75)}
  })
 }
 async function navigate(s,picture=false){
  const target=loc(s);
  const steps=[];
  for(let j=0;j<45;j++){
   if(await target.evaluate(t=>document.activeElement===t)){
    record('focus',{s,steps,target:await describe()});
    if(picture)await snap('focus-'+String(++serial).padStart(2,'0'));
    return
   }
   await page.keyboard.press('Tab');steps.push(await describe());
  }
  record('focus-miss',{s,steps});throw Error('No Tab path to '+s)
 }
 async function touch(s){
  const t=loc(s);await t.waitFor();
  let b;
  for(let step=0;step<4;step++){
   b=await t.boundingBox();
   const x=Math.round(b.x+b.width/2),y=Math.round(b.y+b.height/2);
   const onTarget=await t.evaluate((t,{x,y})=>t.contains(document.elementFromPoint(x,y)),{x,y});
   if(onTarget){
    record('tap',{s,box:b,x,y});
    await page.touchscreen.tap(x,y);
    await page.waitForTimeout(120);
    return
   }
   const m=await t.evaluate(t=>{for(let a=t.parentElement;a;a=a.parentElement){const r=a.getBoundingClientRect();if(a.scrollHeight>a.clientHeight+1&&['auto','scroll'].includes(getComputedStyle(a).overflowY))return {top:Math.max(0,r.top),bottom:Math.min(innerHeight,r.bottom),scroll:a.scrollTop}}return {top:0,bottom:innerHeight,scroll:scrollY}});
   const dir=y>(m.bottom+m.top)/2?-1:1;
   const from=Math.round(dir<0?m.bottom-55:m.top+65),to=Math.round(from+dir*Math.min(Math.abs(y-(m.bottom+m.top)/2)+20,Math.max(55,m.bottom-m.top-135)));
   record('swipe',{s,m,x,from,to,box:b});
   for(let j=0;j<=12;j++){
    await session.send('Input.dispatchTouchEvent',{type:j?'touchMove':'touchStart',touchPoints:[{x,y:Math.round(from+(to-from)*j/12)}]});await page.waitForTimeout(22)
   }
   await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForTimeout(350)
  }
  throw Error('Unable to bring visible target into touch path '+s+' '+JSON.stringify(b))
 }
 async function act(s,picture=false){
  phase=s;
  const t=loc(s);
  if(await t.isDisabled()){record('disabled',{s});return false}
  if(keys){await navigate(s,picture);record('key',{s,key:'Enter'});await page.keyboard.press('Enter')}
  else if(phone)await touch(s);
  else {record('mouse',{s,box:await t.boundingBox()});await t.click()}
  return true
 }
 async function enter(s,value){
  const t=loc(s);
  if(keys)await navigate(s,true);else await act(s);
  if(!await t.evaluate(e=>e===document.activeElement))throw Error('Focus missed '+s);
  if(!phone){await page.keyboard.press('Control+a');await page.keyboard.press('Backspace')}
  else if(await t.inputValue())throw Error('Phone amount unexpectedly already filled');
  if(value) {if(phone)await page.keyboard.insertText(value);else await page.keyboard.type(value)}
  const read=await t.inputValue();record('input',{s,value,read,method:phone?'text after touch':'keyboard'});
  if(read!==value)throw Error('Input shows '+read+' expected '+value)
 }
 async function choose(id){
  const s=row(id);
  if(phone&&!await loc(s).isVisible())await act(id.startsWith('PAY-')?d.r:d.i);
  if(await loc(s).getAttribute('aria-pressed')==='true'){record('retained-selection',{id});return}
  await act(s,keys)
 }
 async function select(r,i){
  if(r)await choose('PAY-'+r);
  if(i)await choose('INV-'+i)
 }
 async function commit(value,name){
  await enter('#amount',value);
  await snap(name+'-before');
  await act(d.submit,keys);
  await snap(name,phone?230:110);
 }
 async function exportFile(name,mode='save'){
  if(!await loc(d[mode]).isVisible())await act(d.menu);
  const f=name+(mode==='save'?'.json':'.csv');
  const [download]=await Promise.all([page.waitForEvent('download',{timeout:6500}),act(d[mode])]);
  await download.saveAs(file(f));
  const info={file:f,source:download.suggestedFilename(),who,at:stamp()};
  trace.downloads.push(info);record('download',info);
  if(phone&&alias==='W02'&&await loc('#close').isVisible())await act('#close');
  return file(f)
 }
 async function load(filename){
  if(!await loc(d.open).isVisible())await act(d.menu);
  const [chooser]=await Promise.all([page.waitForEvent('filechooser'),act(d.open)]);
  await chooser.setFiles(filename);record('open-real-file',{who,file:path.basename(filename)});
  await page.waitForTimeout(3000)
 }
 async function allocate(r,i,n,name){
  await select(r,i);
  await commit(numeric(n),name);
  await exportFile(name)
 }
 async function undo(name){
  await act(d.undo,keys);
  await snap(name,phone?250:130);
  await exportFile(name)
 }
 async function filters(text,side='both'){
  if(side!=='invoices')await enter(query('receipts'),text);
  if(side!=='receipts')await enter(query('invoices'),text)
 }
 async function readPhone(name){
  for(const [side,control] of [['receipts',d.r],['invoices',d.i]]){
   if(alias==='W18'||await loc(control).getAttribute('aria-pressed')!=='true')await act(control);
   await snap(name+'-'+side,165);
   if(alias==='W18')await act('#picker .close')
  }
 }
 async function first(){
  await allocate(902,2402,12345,'S1');
  if(phone)await readPhone('S1')
 }
 async function second(){
  const reset=alias==='W26';
  await allocate(reset?902:null,2403,5155,'S2');
  if(phone)await readPhone('S2')
 }
 try{
  await fresh('sender');
  await snap('S0');
  if(keys){
   await allocate(904,2404,6666,'K');
   await undo('undo-S0')
  }else if(phone){
   await first();await second();
   await undo('undo-S1');await readPhone('undo-S1');
  }else if(branch==='main'){
   await exportFile('S0');
   await filters('Ari Lee');await snap('find-Ari');await filters('');
   await first();await second();
   await filters('Ari Lee');await snap('filter-Ari');
   await allocate(903,2402,5155,'S3');
   await allocate(903,2403,14845,'S4');
   await filters('');
   await allocate(905,2403,6000,'S5');
   await allocate(904,2404,33875,'S6');
   await allocate(906,2405,4321,'M');
   await reopen();await snap('reopened-M');await exportFile('reopened-M');
   await undo('local-S6');
   await allocate(906,2405,12500,'H');
   await filters('Atlas Co');await snap('H-filtered');
   const transfer=await exportFile('H-filtered');
   await snap('H-filtered-CSV');await exportFile('H-filtered','csv');
   await fresh('recipient');await snap('receiver-S0');
   await load(transfer);await snap('receiver-H');await exportFile('receiver-H');
   await undo('receiver-S6');
   if(await loc(query('receipts')).inputValue()||await loc(query('invoices')).inputValue())await filters('');
   await allocate(901,2401,45000,'S7');
   await allocate(906,2405,12500,'S8');
   await exportFile('S8','csv')
  }else{
   await first();
   if(branch!=='receipt-limit')await second();
   if(branch==='receipt-limit'||branch==='invoice-limit'){
    if(branch==='receipt-limit')await select(alias==='W26'?902:null,2403);
    else await select(903,2402);
    await commit('51.56','over');
    await exportFile('over')
   }else{
    await select(903,2403);
    for(const [label,amount] of [['zero','0.00'],['negative','-1.00'],['empty','']]){
     await commit(amount,label);
     await exportFile(label)
    }
    if(alias==='W18'){
     await fresh('open-S2-with-no-selection');await load(file('S2.json'));await snap('reopened-no-selection');
     await choose('PAY-903')
    }else if(alias==='W02')await act(row('INV-2403'));
    else if(alias==='W26')await act('[data-action=clear][data-side=invoices]');
    if(alias==='W27'){
     record('no-deselect',{reason:'No deselect control for one side at S2, clicking the selected invoice retains it.'});
     await act(row('INV-2403'));await snap('still-selected');await exportFile('still-selected')
    }else{
     await commit('1.00','missing');
     await exportFile('missing')
    }
    await undo('diagnose-S1');
    if(alias==='W27'){
     await fresh('supplement-missing-at-S0');
     await choose('PAY-903');await commit('1.00','missing-S0');await exportFile('missing-S0')
    }
   }
  }
  trace.completed=true;
 }catch(e){
  trace.completed=false;
  trace.failure={phase,error:e.stack,at:stamp()};
  if(page&&!page.isClosed())await snap('first-failure').catch(()=>{});
 }finally{
  if(ctx)await ctx.close();
  trace.errors=errors.slice(errorIndex);trace.offOrigin=blocked.slice(blockedIndex);
  trace.finishedAt=stamp();
  write(file('trace.json'),trace);
  const status={alias,branch,completed:trace.completed,failure:trace.failure,downloads:trace.downloads.length,errors:trace.errors};
  statuses.push(status);write(path.join(out,'status.json'),statuses);
  console.log(alias,branch,trace.completed?'ok':'stopped',trace.downloads.length,trace.failure?.error.slice(0,236)||'');
 }
}
start(async env=>{
 console.log('Evidence',out);
 for(const alias of aliases.filter(a=>requested.includes(a))){
  for(const branch of branches.filter(b=>subset.includes(b)))await run(env,alias,branch)
 }
}).catch(e=>{console.error(e);process.exitCode=1})
