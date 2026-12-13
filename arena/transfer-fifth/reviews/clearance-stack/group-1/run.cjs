const {chromium}=require("playwright"),fs=require("fs"),path=require("path"),{pathToFileURL}=require('url'),{spawnSync}=require('child_process')
process.chdir(__dirname)
const root=path.resolve('../..'),input=path.join(root,'judging','clearance')
const output=process.argv[2]||('replay-'+Date.now())
fs.mkdirSync(output,{recursive:false})
const widths=[[1440,900],[390,640],[320,480]]
const write=(f,d)=>fs.writeFileSync(f,JSON.stringify(d,null,2)+'\n')
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const order=['Z05','Z06','Z13','Z32']
async function exercise(browser,alias,width,height,scenario){
 const z=Number(alias.slice(1)),mob=width<900, kb=!mob&&scenario==='revision'
 const dir=path.join(output,alias,width+'-'+scenario)
 fs.mkdirSync(dir,{recursive:true})
 const log={alias,scenario,width,height,browser:browser.version(),mobile:mob,keyboard:kb,locale:'en-US',timezoneId:'Asia/Taipei',startedAt:new Date().toISOString(),events:[],errors:[],screens:[],downloads:[],verification:[]}
 const saveLog=()=>write(dir+'/run.json',log)
 const step=(action,details)=>log.events.push({at:Date.now(),action,details})
 let ctx,p,section
 async function page(fresh=true){
  if(fresh){if(ctx)await ctx.close();ctx=await browser.newContext({isMobile:mob,hasTouch:mob,deviceScaleFactor:1,offline:true,viewport:{width,height},locale:log.locale,timezoneId:log.timezoneId,acceptDownloads:true})}else await p.close()
  p=await ctx.newPage();p.setDefaultTimeout(2200)
  p.on('pageerror',e=>log.errors.push(String(e)))
  p.on('console',msg=>{if(msg.type()==='error')log.errors.push(msg.text())})
  p.on('dialog',async dialog=>{step('dialog',dialog.message());await dialog.accept()})
  await p.goto(pathToFileURL(path.join(root,alias,'index.html')).href)
  step(fresh?'New browser context':'Closed page and reopened on same browser',alias+'/index.html')
  await wait(100)
 }
 async function snap(id){
  await wait(85)
  const snapshot=await p.evaluate(()=>{
   const measure=el=>{const {x,y,width,height}=el.getBoundingClientRect();return [x,y,width,height].map(Math.round)}
   const info=el=>({tag:el.tagName,id:el.id,aria:el.getAttribute('aria-label'),title:el.title,field:el.name||el.dataset.key||el.dataset.field,value:el.tagName==='SELECT'?el.selectedOptions[0]?.textContent:el.value,bounds:measure(el),focused:el===document.activeElement,invalid:el.getAttribute('aria-invalid')})
   const a=document.activeElement,r=a.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
   return {doc:document.body.innerText,dialog:document.querySelector('dialog[open]')?.innerText,fields:[...document.querySelectorAll('input,select,button[aria-pressed=true]')].filter(e=>e.offsetWidth&&e.offsetHeight).map(info),active:info(a),focusCenterVisible:!!hit&&a.contains(hit),scroll:[window.scrollX,window.scrollY],width:innerWidth,scrollWidth:document.documentElement.scrollWidth,modalScroll:[...document.querySelectorAll('dialog[open],dialog[open] *')].filter(e=>e.clientHeight>0&&e.scrollHeight-e.clientHeight>3).map(e=>[e.className,e.scrollTop,e.scrollHeight,e.clientHeight]),touch:navigator.maxTouchPoints}
  })
  await p.screenshot({path:dir+'/'+id+'.png'})
  write(dir+'/'+id+'.json',snapshot);log.screens.push(id);step('record',id);saveLog()
 }
 const el=selector=>p.locator(selector).first()
 async function tabTo(selector){
  const target=el(selector);await target.waitFor({state:'visible'})
  const sequence=[]
  for(let i=0;i<90;i++){
   const current=await target.evaluate(t=>{const a=document.activeElement;return a===t?null:(a.id||a.getAttribute('aria-label')||a.innerText?.slice(0,20)||a.tagName)})
   if(current===null){step('keyboard reach',{selector,tabs:i,sequence});return}
   sequence.push(current);await p.keyboard.press('Tab')
  }
  step('keyboard unreachable',{selector,sequence});throw Error('Tab traversal '+selector)
 }
 async function go(selector){
  const l=el(selector)
  step(mob?'tap':kb?'keyboard Enter':'click',selector)
  if(mob)await l.tap()
  else if(kb){await tabTo(selector);await p.keyboard.press('Enter')}
  else await l.click()
  await wait(40)
 }
 async function field(selector,value){
  const l=el(selector)
  step(mob?'tap field and replace':kb?'keyboard replace':'fill',{selector,value})
  if(mob){
   await l.tap()
   if(!await l.evaluate(x=>x===document.activeElement))throw Error('Tap focus '+selector)
   await l.fill(String(value))
  }else if(kb){
   await tabTo(selector)
   await p.keyboard.press('Control+a')
   await p.keyboard.type(String(value),{delay:25})
  }else await l.fill(String(value))
  await wait(50)
 }
 const row=i=>'[data-row="'+i+'"]'
 const sel=(i,k)=>z===32?'#f-'+k:((z===6&&i===-1?'dialog[open]':row(i))+' '+(k==='unit'?'select:not([name=direction])':'['+(z===5?'data-field':z===6?'name':'data-key')+'="'+k+'"]'))
 const ok=z===32?'#ok':'dialog[open] form button.primary'
 async function load(file='assembly.json'){
  const f=path.resolve(input,file)
  step('import',path.basename(f))
  if(mob&&z===5)await go('#open')
  if(mob&&z===32)await go('#file')
  const control=mob&&z===5?'#pick':mob&&z===32?'#load':'#import'
  const choose=async selector=>{
   const [chooser]=await Promise.all([p.waitForEvent('filechooser',{timeout:6000}),go(selector)])
   await chooser.setFiles(f)
   await wait(120)
  }
  if(z===5||z===6)await choose(control)
  else{
   await go(control); await choose(z===13?'#file':'#upload');await go(ok)
  }
  await wait(130)
 }
 async function choose(i,kind,v){
  const selector=sel(i,kind)
  step('select',{selector,v});await el(selector).selectOption(v);await wait(50)
 }
 async function addPart(idx,name,sign,u,n,lo,hi,first=false){
  if(!first||z===13||z===32)await go('#add')
  const i=z===6?-1:idx
  await field(sel(i,'name'),name)
  if(u!=='mm')await choose(i,'unit',u)
  if(sign===-1)await direction(i)
  for(const [k,v] of Object.entries({nominal:n,lower:lo,upper:hi}))await field(sel(i,k),v)
  if(z===6||z===32)await go(ok);else await p.keyboard.press('Tab')
 }
 async function direction(i){
  if(z===6||z===32)await choose(i,'direction','-1')
  else await go(row(i)+' ['+(z===5?'data-direction':'data-sign')+'="-1"]')
 }
 async function remove(i){
  await go(row(i)+(z===32?'':' .more'));await go(z===32?'#delete':'#remove')
 }
 async function save(name){
  await go(z===32?'#version':'#save')
  await field('dialog[open] input',name)
  await go(ok);await wait(80)
 }
 async function begin(i){if(z===32)await go(row(i))}
 async function commit(){
  if(z===32)await go(ok)
  else if(mob)await go('[data-row="3"] '+(z===5?'.partId':z===6?'.name span':'.id'))
  else {await p.keyboard.press('Tab');step('keyboard','Tab from field')}
  await wait(80)
 }
 async function edit(value,id,cancel=false){
  await begin(3)
  await field(sel(3,'nominal'),value)
  await snap(id+'-focused')
  if(cancel&&z===32)await go('#cancel')
  else{
   await commit()
   if(cancel)await go('#undo')
  }
  await snap(id)
 }
 async function compare(){
  await go('#compare')
  if(z===6){await snap('C06-versions');await go('[data-ref="0"]')}
  await snap('C06-comparison')
  if(z===6){await go('#compared summary');await snap('C06-delta');await go('#clearRef')}
  else await go('#close')
 }
 async function download(ext,prefix){
  const selector=z===13?(ext==='json'?'#editable':'#sheet'):'#'+ext
  if(!await el(selector).isVisible())await go('#export')
  const [d]=await Promise.all([p.waitForEvent('download',{timeout:6000}),go(selector)])
  const file=dir+'/'+prefix+'.'+ext
  await d.saveAs(file)
  log.downloads.push({file,name:d.suggestedFilename()});step('download',file)
  if(await el('dialog[open]').isVisible())await go('#close')
  saveLog();return file
 }
 function verify(prefix,json,csv){
  const proof=spawnSync('python3',['-B',path.join(root,'judging/verify.py'),'clearance',json||'-',csv||'-'],{encoding:'utf8'})
  log.verification.push({prefix,status:proof.status,stdout:proof.stdout,stderr:proof.stderr})
  fs.writeFileSync(dir+'/'+prefix+'.txt',proof.stdout+'\n'+proof.stderr);saveLog()
 }
 async function pair(prefix){
  let csv,json
  for(const ext of ['csv','json']){
   try{let file=await download(ext,prefix);if(ext==='csv')csv=file;else json=file}
   catch(e){log.events.push({action:'failed download',ext,error:e.stack});await snap(prefix+'-'+ext+'-error');if(await el('dialog[open]').isVisible())await go('#close')}
  }
  verify(prefix,json,csv);return json
 }
 try{
  await page()
  section=scenario
  if(scenario==='blank'){
   await snap('C01-fresh')
   if(z===6)await go('#open')
   if(z===32)await go('#file')
   await go('#new')
   await field('dialog[open] input','Locating face');await go(ok)
   await addPart(0,'Pilot bore',1,'mm',10,0,0.003,true)
   await snap('C01-pilot')
   await addPart(1,'Shoulder',-1,'µm',10000,-6,0)
   await snap('C01-contact')
   await download('json','touch-actual');await download('csv','touch-actual')
  }else if(scenario==='values'){
   section='C02'
   await load();await snap('C02-base')
   section='C03'
   await begin(4);await direction(4);if(z===32)await commit()
   await snap('C03-negative');await go('#undo');await snap('C03-undo')
   await load('offset.json');await snap('C03-offset')
   section='C04'
   await page();await load();await begin(1);await field(sel(1,'lower'),'-0.005')
   await field(sel(1,'upper'),'0.010');await commit();await snap('C04-tight')
   section='C05'
   await page();await load()
   for(const u of ['mm','µm']){
    await begin(3);await choose(3,'unit',u);if(z===32)await commit()
    await snap(u==='mm'?'C05-mm':'C05-um')
   }
  }else if(scenario==='revision'){
   section='C06'
   await snap('C06-fresh')
   await load();await snap('C06-base')
   if(z!==32)await save('Original')
   await snap('C06-original')
   await edit(190,'C06-cancel',true)
   await edit(190,'C06-commit')
   await compare()
   await go('#undo');await snap('C06-undo');await go('#redo');await snap('C06-redo')
   await save('Revised');await snap('C06-save')
   section='C09'
   await page(false);await snap('C09-reopen')
   await go(z===32?'#file':'#open');await snap('C09-list')
   if(z===5)await go('#file0')
   if(z===13)await go('button[data-open="0"]')
   if(z===6){await go('button[data-versions]');await snap('C09-versions');await go('[data-restore="1"]')}
   if(z===32){await go('[data-project="1"]');await go('#compare');await snap('C09-versions');await go('#close')}
   await snap('C09-confirm')
   section='C10-C11'
   const json=await pair('sent')
   if(!json)throw Error('No editable JSON download')
   section='C11'
   await page()
   await snap('C11-fresh')
   await load(path.resolve(json))
   await snap('C11-received')
   await edit(255,'C11-commit')
   await go('#undo');await snap('C11-undo')
   await pair('after-undo')
   await save('Reopened');await snap('C11-save')
   await page(false);await snap('C11-reload')
  }else if(scenario==='trial'){
   section='C07';await load()
   await addPart(5,'Trial spacer',1,'µm',60,-3,4);await snap('C07-add')
   await remove(5);await snap('C07-remove')
   await remove(3);await snap('C07-delete')
   await go('#undo');await snap('C07-undo')
   await download('json','restored')
  }else if(scenario==='invalid'){
   section='C08'
   await load();await load('invalid.json');await snap('C08-invalid')
   if(await el('dialog[open]').isVisible())await go('#close')
   await snap('C08-still')
   await begin(0);await field(sel(0,'lower'),'0.040');await snap('C08-bad-deviation')
   if(z===32){await go(ok);await snap('C08-invalid-submit')}
   await field(sel(0,'lower'),'-0.030');await commit();await snap('C08-restored')
   await download('json','corrected')
  }
  log.completed=true
 }catch(e){
  log.failure={section,message:e.stack}
  try{await snap('first-failure')}catch(err){log.captureError=String(err)}
 }finally{
  log.finishedAt=new Date().toISOString()
  saveLog()
  if(ctx)await ctx.close()
  console.log(dir,log.completed?'done':log.failure,log.verification.map(x=>x.stdout.trim()),log.errors)
 }
}
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true})
 for(const alias of order.filter(a=>!process.env.ONLY||process.env.ONLY.split(',').includes(a))){
  for(const [w,h] of widths){
   if(process.env.WIDTHS&&!process.env.WIDTHS.split(',').includes(String(w)))continue
   for(const s of w===1440?['blank','values','revision','trial','invalid']:['revision']){
    if(process.env.CASES&&!process.env.CASES.split(',').includes(s))continue
    await exercise(browser,alias,w,h,s)
   }
  }
 }
 await browser.close()
})().catch(e=>{console.error(e);process.exit(1)})

