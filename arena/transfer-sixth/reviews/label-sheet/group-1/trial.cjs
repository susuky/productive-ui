const {fs,path,chromium,order,sizes,save,dirfile}=require('./common.cjs'),{enter}=require('./ops.cjs');
const selectedInput=dirfile('judging','label-project.json');
const tag=process.argv[2]||'run', filter=process.argv[3]||'', widths=process.argv[4]||'', modes=process.argv[5]||'original,core,output';
async function state(w,key,download=true){
 const {p,dir,log}=w;
 await p.waitForTimeout(55);
 let row=await p.evaluate(()=>{
  const q=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s)),desc=n=>({text:n.innerText||n.textContent,title:n.title||'',label:n.getAttribute('aria-label'),selected:n.getAttribute('aria-pressed')});
  const inputs=all('input[name]'),active=document.activeElement,rows=all('#list button'),i=rows.findIndex(n=>n.getAttribute('aria-pressed')==='true');
  return {href:location.href,page:q('#pages [aria-pressed=true]')?.textContent,selected:i+1,selectedLabel:rows[i]&&desc(rows[i]),warning:desc(q('#warning')),status:desc(q('#status')),fields:Object.fromEntries(inputs.map(n=>[n.name,n.value])),visibleFields:inputs.filter(n=>n.getBoundingClientRect().width).map(n=>n.name),focus:active.name||active.id||active.title||active.tagName,rows:rows.map(desc),art:all('#paper [data-id]').map(n=>({id:n.dataset.id,label:n.getAttribute('aria-label'),transform:n.getAttribute('transform')})),text:document.body.innerText};
 });
 save(dir,key+'.ui.json',row);log.events.push(['ui',key,row.page,row.selected,row.fields.text,row.fields.date,row.warning.text,row.focus]);
 await w.snap(key);
 if(download)await w.get(key+'.json');
 return row
}
async function select(w,i,record=''){
 if(w.m&&['Y05','Y10'].includes(w.app))await w.click('#choose,#browse','Stickers');
 let r=w.vis('#list button').nth(i-1);
 if(record)await w.snap(record+'-before');
 await w.click(r,'list '+i+' '+(await r.textContent()));
}
async function editMode(w,text){
 const field=text?'#text':'input[name=x]';
 if(await w.p.locator(field).isVisible())return;
 await w.click('#mode,#toggle,#textMode',text?'Text':'Position');
}
async function drag(w,id){
 const {p,m,log}=w;
 let box=await p.locator('#paper [data-id="'+id+'"]').boundingBox();
 const from={x:Math.round(box.x+box.width/2),y:Math.round(box.y+box.height/2)},to={x:from.x+(m?12:29),y:from.y+(m?19:42)};
 log.events.push([m?'touch drag':'mouse drag',id,from,to]);
 if(m){
  const session=await p.context().newCDPSession(p);
  const move=(type,pt)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:pt?[{...pt,radiusX:2,radiusY:2,id:0}]:[]});
  await move('touchStart',from);await p.waitForTimeout(70);
  for(let i=1;i<=8;i++){await move('touchMove',{x:Math.round(from.x+(to.x-from.x)*i/8),y:Math.round(from.y+(to.y-from.y)*i/8)});await p.waitForTimeout(22)}
  await move('touchEnd');await session.detach();
 }else{
  await p.mouse.move(from.x,from.y);await p.mouse.down();await p.mouse.move(to.x,to.y,{steps:10});await p.mouse.up()
 }
 await p.waitForTimeout(200)
}
async function printFirst(w,name,active=w.app){
 const {p,dir,log,m}=w;
 if(m&&active==='Y01')await w.menu();
 await w.snap(name+'-entry');
 const old=await p.locator('#output').innerHTML();
 await p.evaluate(()=>window.addEventListener('beforeprint',()=>console.info('LABEL-PRINT '+new XMLSerializer().serializeToString(document.querySelector('#output svg'))),{once:true}));
 const listen=p.waitForEvent('console',{predicate:r=>r.text().startsWith('LABEL-PRINT '),timeout:3500}).then(r=>r.text().slice(12)).catch(e=>{log.events.push(['beforeprint timeout',String(e)]);return ''});
 await w.click('#print','Print');let content=await listen;
 save(dir,name+'.svg',content);
 const observation={deadlineMs:3500,priorOutput:old,event:content?'beforeprint':'none',after:await p.locator('#output').innerHTML()};
 log.events.push(['Print',name,observation.event,old.length,content.length]);save(dir,name+'.event.json',observation);
}
async function using(browser,app,sz,dir,fn){
 const w=await enter(browser,app,sz,dir);
 try{await fn(w)}
 catch(e){w.log.failure=e.stack;console.log('BLOCKED',dir,e.stack);await w.snap('first-block').catch(()=>{});save(dir,'failure.txt',e.stack);return false}
 finally{await w.finish()}
 return true
}
async function baseline(b,a,sz,dir){
 return await using(b,'original/product',sz,dir,async w=>{
  const {p,log}=w;
  await p.locator('#list button').first().waitFor({state:'attached'});
  await state(w,'L01-original');
  await w.get('L01-front-original.svg','#download');
  await w.page('Spare');await select(w,5);
  await w.click('#text');await w.press('Control+a');
  log.events.push(['keyboard.insertText','Volunteer, 北側']);await p.keyboard.insertText('Volunteer, 北側');await w.press('Tab');
  await w.click('#save');await state(w,'L01-saved');await w.get('L01-spare-original.svg','#download');
  log.events.push(['network source replaced in same context',p.url(),'original/product',a]);
  w.root.current=a;await p.reload();await p.locator('#list button').first().waitFor({state:'attached'});
  await state(w,'L01-reopened');await w.get('L01-spare-candidate.svg','#download');
  await w.click('#right');await state(w,'L01-quarter');await w.click('#undo');await state(w,'L01-restored');
  await w.page('Front');await w.get('L01-front-candidate.svg','#download');
  await w.page('Spare');await printFirst(w,'L01-print',a)
 })
}
async function keyboard(w){
 const {p,press,log}=w;
 await w.click('input[name=x]');await press('Tab');let focus=await p.evaluate(()=>document.activeElement.name);
 log.events.push(['focus after x tab',focus]);await state(w,'L07-tab',false)
 if(focus!=='y'){log.events.push(['unexpected focus, click Y',focus]);await w.click('input[name=y]')}
 await press('Control+a');await p.keyboard.type('21');log.events.push(['type','21']);await press('Tab');await state(w,'L07-y21');
 let target='';
 for(let i=0;i<50;i++){
   await press('Shift+Tab');target=await p.evaluate(()=>document.activeElement.id);if(target==='undo')break;
 }
 log.events.push(['Shift+Tab to',target]);
 if(target==='undo'){await w.snap('L07-key-undo');await press('Enter')}else{log.events.push(['undo via keyboard shortcut']);await press('Control+z')}
 await state(w,'L07-undo')
}
async function work(b,a,sz,dir){
 return using(b,a,sz,dir,async w=>{
  const {p,log}=w;
  await p.locator('#list button').first().waitFor({state:'attached'});
  await state(w,'L01-clean');
  await w.loadProject(selectedInput);await state(w,'L02-loaded');
  await w.page('Back');await select(w,1);await state(w,'L02-back');
  await w.page('Front');
  for(let i=1;i<=7;i++){await select(w,i,i===2?'L03-list':'');await state(w,'L03-'+i,false)}
  await select(w,2);await w.change('x',90);await state(w,'L04-x90');
  await select(w,4);await w.change('rotation',35);await state(w,'L05-r35');
  await w.change('width',44.5);await state(w,'L05-width');
  await w.change('height',23.25);await state(w,'L05-shape');
  await w.change('y',85);await state(w,'L05-y85');await w.click('#undo');await state(w,'L05-y-undo');
  await w.change('x',72);await state(w,'L05-x72');await w.click('#undo');await state(w,'L05-x-undo');
  await select(w,2);await state(w,'L06-before');
  await drag(w,'ticket-b');let moved=await state(w,'L06-drag');
  if(moved.fields.x==='90'&&moved.fields.y==='18'){log.events.push(['first drag did not move','retry once']);await drag(w,'ticket-b');moved=await state(w,'L06-drag-retry')}
  if(moved.fields.x!=='90'||moved.fields.y!=='18')await w.click('#undo');
  await state(w,'L06-drag-undo');
  await editMode(w,true);await w.change('text','Entry B');await state(w,'L06-text');
  await w.click('#undo');await state(w,'L06-text-undo');await editMode(w,false);
  await select(w,1);await state(w,'L07-other',false);await select(w,2);await state(w,'L07-return',false);
  if(w.m){await w.change('y',21);await state(w,'L07-y21');await w.click('#undo');await state(w,'L07-undo')}else await keyboard(w);
  await w.change('y',22);await state(w,'L07-y22');await w.click('#undo');await state(w,'L07-again');
  for(let [page,i] of [['Front',4],['Back',1]]){
   await w.page(page);await select(w,i);await w.click('#save');
   await state(w,'L08-'+page+'-saved');log.events.push(['reload',p.url()]);await p.reload();await p.locator('#list button').first().waitFor({state:'attached'});
   await state(w,'L08-'+page+'-reopened');
   await w.get('L09-'+page+'.json');await w.get('L11-'+page+'.svg','#download');
  }
 })
}
async function receive(b,a,sz,d,page,file){
 await using(b,a,sz,d,async w=>{
  await w.loadProject(file);await state(w,'L09-received');
  if(page==='Front'){
   await w.change('x',64.25);await state(w,'L10-x64.25');
   await w.click('#undo');await state(w,'L10-undo');
  }else{
   await w.change('x',20.25);await state(w,'extra-x20.25');
   await w.click('#undo');await state(w,'extra-undo')
  }
  await w.click('#save');await state(w,'L10-saved');
  await w.p.reload();await w.p.locator('#list button').first().waitFor({state:'attached'});
  await state(w,'L10-reopened');await w.get('L11-received.svg','#download')
 })
}
async function printing(b,a,sz,dir,file){
 for(let method of ['Print','PDF']){
  await using(b,a,sz,path.join(dir,method),async w=>{
   await w.loadProject(file);await state(w,'L12-entry',false);
   if(method==='Print')await printFirst(w,'L12-print');
   else {
    let pdfPath=path.join(w.dir,'L12-browser.pdf');w.log.events.push(['browser print-media PDF',pdfPath]);
    await w.p.pdf({path:pdfPath,format:'A4',preferCSSPageSize:true,printBackground:true,displayHeaderFooter:false,scale:1});
    save(w.dir,'L12-pdf-output.svg',await w.p.locator('#output svg').evaluate(n=>new XMLSerializer().serializeToString(n)));
   }
  })
 }
}
;(async()=>{
 let b=await chromium.launch({args:['--disable-gpu']});
 console.log(new Date().toISOString(),b.version(),process.version,require('playwright/package.json').version);
 for(let a of order){if(filter&&!filter.includes(a))continue;
  for(let sz of sizes){
   if(widths&&!widths.includes(String(sz[0])))continue;
   let dir=path.join(tag,a,String(sz[0])),core=path.join(dir,'core');
   console.log('START',dir,new Date().toISOString());
   if(modes.includes('original'))await baseline(b,a,sz,path.join(dir,'baseline'));
   if(modes.includes('core'))await work(b,a,sz,core);
   if(modes.includes('output')){
    for(let page of ['Front','Back']){
     let file=path.join(core,'L09-'+page+'.json');
     if(!fs.existsSync(file)){console.log('NO HANDOFF',dir,page);continue}
     await receive(b,a,sz,path.join(dir,'receiver-'+page),page,file);
     await printing(b,a,sz,path.join(dir,'print-'+page),file);
    }
   }
   console.log('DONE',dir,new Date().toISOString())
  }
 }
 await b.close()
})().catch(e=>{console.error(e);process.exit(1)})
