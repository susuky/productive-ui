const {fs,p,write,view}=require('./runner.cjs');
const {make,sleep}=require('./actions.cjs');
const textButtons={Y29:'#show-text',Y23:'#mode',Y12:'#rename',Y03:'#typeMode'};
async function session(b,alias,w,h,folder,source=alias){
 const a=await make(b,alias,w,h,folder,source),{page,log,click}=a;
 const mobile=w<500;
 async function mark(name,picture=true){
  if(picture)await a.snap(name);
  const result=await page.evaluate(()=>{
   const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s)),t=n=>n?.textContent?.trim()??'',elem=n=>n&&[n.tagName,n.id,n.name,n.title,n.getAttribute('aria-label'),n.type==='number'||n.type==='text'?n.value:''].filter(Boolean).join(' '),row=$('#list [aria-pressed=true]');
   return {url:location.href,page:t($('#pages [aria-pressed=true]')),index:all('#list button').indexOf(row)+1,selected:t(row),label:row?.getAttribute('aria-label'),status:t($('#status')),warning:t($('#warning')),fullWarning:$('#warning')?.title,fields:Object.fromEntries(all('input[name]').map(n=>[n.name,n.value])),focus:elem(document.activeElement),paper:$('#paper')?.getBoundingClientRect().toJSON(),art:all('#paper [data-id]').map(n=>[n.dataset.id,n.getAttribute('transform'),n.getAttribute('aria-label')]),rows:all('#list button').map(n=>[t(n),n.getAttribute('aria-label'),n.title,n.className,n.lastElementChild?.outerHTML.slice(0,210)]),issues:all('#paper [stroke-dasharray]').map(n=>[n.getAttribute('transform'),n.getAttribute('stroke')]),undo:!$('#undo')?.disabled,printPrepared:!!$('#output svg')};
  });
  result.viewport=await view(page);log('read',{name,...result});return result;
 }
 async function state(name,download=true){const info=await mark(name);if(download)await a.dl('export',name+'.json');console.log(alias,w,name,info.page,info.index,Object.values(info.fields).join('|'),info.status);return info}
 async function svg(name){return a.dl('download',name+'.svg')}
 async function print(name,original=false){
  const where=p.join(folder,name);
  if(mobile&&alias==='Y12'&&!original)await click('summary:visible');
  const pre=await page.locator('#output svg').count();
  if(pre)fs.writeFileSync(where+'-previous.xml',await page.locator('#output svg').evaluate(n=>new XMLSerializer().serializeToString(n)));
  const timeout=5000;
  const obs=page.evaluate(timeout=>new Promise(resolve=>{
   const start=performance.now(),times={};
   const done=reason=>resolve({times,reason,svg:document.querySelector('#output svg')?new XMLSerializer().serializeToString(document.querySelector('#output svg')):null});
   window.addEventListener('beforeprint',()=>{times.before=performance.now()-start;times.text=document.querySelector('#output svg')?.textContent},{once:true});
   window.addEventListener('afterprint',()=>{times.after=performance.now()-start;done('afterprint')},{once:true});
   setTimeout(()=>done('timeout'),timeout);
  }),timeout);
  await click('#print');
  const {times,reason,svg}=await obs;
  if(svg)fs.writeFileSync(where+'-print.svg',svg);
  log('Print',{name,pre,timeout,times,reason,svg:!!svg});console.log(alias,w,'print',name,pre,reason,times.text);return times;
 }
 async function pdf(name){
  log('PDF',{name,pre:await page.locator('#output svg').count()});
  await page.pdf({path:p.join(folder,name+'.pdf'),printBackground:true,preferCSSPageSize:true,displayHeaderFooter:false});
 }
 async function editText(text,what='text'){
  if(mobile&&!await a.fields(what).isVisible())await click(textButtons[alias]);
  await a.value(what,text);
  if(mobile&&!await a.fields('x').isVisible())await click(alias==='Y12'?'#done':textButtons[alias]);
  else if(mobile&&await a.fields('text').isVisible())await click(alias==='Y12'?'#done':textButtons[alias]);
 }
 async function reload(){log('reload');await page.reload();await sleep(110)}
 async function key(key){log('key',{key});await page.keyboard.press(key);await sleep(45)}
 async function undo(){await click('#undo');await sleep(55)}
 async function drag(id){
  const paper=await page.locator('#paper').boundingBox(),box=await page.locator('#paper [data-id="'+id+'"]').first().boundingBox();
  const x=Math.round(box.x+box.width/2),y=Math.round(box.y+box.height/2),dx=Math.round(paper.width*14/210),dy=Math.round(paper.width*19/210);
  const hit=await page.evaluate(([x,y])=>document.elementFromPoint(x,y)?.closest('[data-id]')?.getAttribute('data-id'),[x,y]);
  log('drag',{id,hit,x,y,dx,dy,paper,mobile});
  if(mobile){
   const cdp=await a.context.newCDPSession(page);
   const send=(type,i)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:x+dx*i/6,y:y+dy*i/6,id:1,radiusX:2,radiusY:2}]});
   await send('touchStart',0);for(let i=1;i<=6;i++)await send('touchMove',i);await send('touchEnd',6);await cdp.detach()
  }else{await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+dx,y+dy,{steps:8});await page.mouse.up()}
  await sleep(100)
 }
 return {...a,alias,w,h,folder,mobile,mark,state,svg,print,pdf,editText,reload,key,undo,drag}
}
async function run(name,task){
 const {aliases,sizes,launch}=require('./runner.cjs');
 const b=await launch(),dest=p.resolve(__dirname,process.argv[2]||name+'-'+Date.now());fs.mkdirSync(dest);
 for(const alias of aliases.filter(a=>!process.env.ALIAS||process.env.ALIAS.includes(a))){
  for(const [w,h] of sizes.filter(([w])=>!process.env.WIDTH||process.env.WIDTH.includes(w))){
   console.log('START',alias,w,new Date().toISOString());
   let folder=p.join(dest,alias,String(w)),a;
   const start=async(sub,source)=>{if(a)await a.close();a=await session(b,alias,w,h,p.join(folder,sub),source);await a.open();return a};
   try{await task({b,start,folder,alias,w,h});console.log('END',alias,w)}
   catch(err){console.error('ERROR',alias,w,err.stack);if(a)await a.failure(err)}
   finally{if(a)await a.close()}
  }
 } await b.close()
}
module.exports={session,run}
