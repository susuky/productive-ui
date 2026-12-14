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
;(async()=>{
 let b=await chromium.launch({args:['--disable-gpu']});
 for(let a of order){
  let d=path.join('adjacent',a);
  await using(b,a,sizes[2],d,async w=>{
   await w.loadProject(selectedInput);await select(w,2,'choice');await state(w,'initial');
   const action=w.p.getByRole('button',{name:/^(Find space|Move clear|Move right 1 mm)$/i});
   let count=0;
   do{await w.click(action,'visible relief control');count++;}while(count<8&&(await w.p.locator('#warning').innerText()).match(/overlaps/i)&&a==='Y09');
   let r=await state(w,'clear');let undo=0,t;
   do{await w.click('#undo');undo++;t=await state(w,'undo-'+undo,undo===1||count===undo)}while(undo<count&&t.fields.x!=='74')
   console.log(a,count,r.fields.x,r.fields.y,r.warning.text.replace(/\n/g,' '),undo,t.fields.x,t.fields.y);
  });
 }
 await b.close()
})().catch(e=>{console.error(e);process.exit(1)})
