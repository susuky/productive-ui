'use strict'
// From review/group-2, run node replay.cjs [output directory] [alias ...].
// Never edits an input. The only writes are inside a fresh output directory below this script.
const { chromium }=require('playwright'), fs=require('fs'), path=require('path'), {pathToFileURL}=require('url'), {spawnSync}=require('child_process')
const here=__dirname, base=path.resolve(here,'../..'), input=path.join(base,'judging','clearance')
const dir=path.join(here,path.basename(process.argv[2]||'replay-'+Date.now()))
fs.mkdirSync(dir)
const products=['Z18','Z33','Z22','Z21'].filter(a=>!process.argv[3]||process.argv.slice(3).includes(a))
const views=[[1440,900],[390,640],[320,480]]
const now=()=>new Date().toISOString()
const json=(p,t)=>fs.writeFileSync(p,JSON.stringify(t,null,2))
const wait=ms=>new Promise(ok=>setTimeout(ok,ms))
let b
async function session(alias,width,height,phase) {
 const mobile=width<500, a=alias==='Z18',f=alias==='Z33',s=alias==='Z22',g=alias==='Z21',editor=a||f
 const dest=path.join(dir,alias,width+'-'+phase)
 fs.mkdirSync(dest,{recursive:true})
 const file=n=>path.join(dest,n), timeline=[], states={}, browserErrors=[], downloads=[]
 const report={alias,width,height,phase,started:now(),engine:b.version(),timeline,states,browserErrors,downloads}
 const record=(op,details)=>timeline.push({at:now(),op,...details})
 const write=()=>json(file('trace.json'),report)
 const uri=pathToFileURL(path.join(base,alias,'index.html')).href
 let ctx,p,chapter='start',client=0
 async function open(newClient=true){
  if(newClient){
   if(ctx)await ctx.close()
   ctx=await b.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1,locale:'en-US',timezoneId:'Asia/Taipei',offline:true,acceptDownloads:true})
   client++
  }else{await p.close()}
  record('open',{client,newClient,entry:alias+'/index.html'})
  p=await ctx.newPage()
  p.setDefaultTimeout(5500)
  p.on('filechooser',()=>record('chooser-shown',{chapter}))
  p.on('pageerror',e=>browserErrors.push({at:now(),chapter,message:e.message}))
  p.on('console',m=>{if(m.type()==='error')browserErrors.push({at:now(),chapter,message:m.text()})})
  await p.goto(uri);await wait(80)
 }
 const d=k=>'[data-'+(g?'act':'do')+'="'+k+'"]'
 const q=t=>p.locator(t).first()
 const has=async t=>q(t).isVisible()
 const enter='dialog[open] button[type=submit]'
 const dialog='dialog[open]'
 const row=i=>a?'#parts [data-i="'+i+'"]':'#rows [data-index="'+i+'"]'
 const col=(i,name)=>row(i)+' '+(g?'[data-field="'+name+'"]':'[name="'+name+'"]')
 const gap=a||s?'#gap':'#result',rank=a?'#rank':f?'#ranking':s?'#impact':'#drivers'
 const comp=f||s?'#compare':d('compare')
 async function snap(label){
  chapter=label;await wait(75)
  const info=await p.evaluate(({gap,rank})=>{
   const text=sel=>document.querySelector(sel)?.innerText||''
   const box=e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(Math.round)}
   const item=e=>({label:e.ariaLabel||e.name||e.title||e.id||e.innerText?.slice(0,80),value:e.value,id:e.id,box:box(e),focused:e===document.activeElement,selected:e.selectedOptions?.[0]?.textContent})
   return {body:document.body.innerText,reading:text(gap),ranking:text(rank),dialog:text('dialog[open]'),comparison:text('#diff:not([hidden]),#comparison')||text('dialog[open]'),focus:item(document.activeElement),viewport:[innerWidth,innerHeight],scroll:[scrollX,scrollY],pageWidth:document.documentElement.scrollWidth,
    fields:[...document.querySelectorAll('input,select')].filter(el=>el.getClientRects().length).map(item),
    controls:[...document.querySelectorAll('button,summary')].filter(el=>el.getClientRects().length).map(el=>({label:el.ariaLabel||el.innerText||el.title||el.id,disabled:el.disabled,box:box(el)})),
    rows:[...document.querySelectorAll('#parts .part,#rows .row')].map(el=>({box:box(el),text:el.innerText,fields:[...el.querySelectorAll('input,select')].map(item)})),
    issues:[...document.querySelectorAll('[role=alert],.error,.warning')].filter(e=>e.getClientRects().length&&e.innerText).map(e=>e.innerText)}
  },{gap,rank})
  await p.screenshot({path:file(label+'.png')})
  states[label]=info;record('snapshot',{label,client})
  write()
 }
 async function seek(t){
  const el=q(t)
  await el.waitFor({state:'visible'})
  if(!await el.isEnabled())throw Error('disabled '+t)
  if(mobile)return el
  let log=[]
  for(let k=0;k<92;k++){
   const seen=await el.evaluate(n=>{let e=document.activeElement;return e===n?null:(e.ariaLabel||e.name||e.title||e.id||e.innerText?.slice(0,36)||e.tagName)})
   if(seen===null){if(k)record('Tab',{n:k,target:t,from:log});return el}
   log.push(seen);await p.keyboard.press('Tab')
  }
  record('Tab-unreached',{target:t,from:log})
  throw Error('unreached by Tab '+t)
 }
 async function trigger(t,event){
  const el=await seek(t)
  const op=mobile?'tap':'Enter'
  record(op,{target:t,name:await el.evaluate(e=>e.ariaLabel||e.title||e.innerText?.slice(0,90)||e.id)})
  const perform=()=>mobile?el.tap():p.keyboard.press('Enter')
  if(event){const pending=p.waitForEvent(event);await wait(120);return (await Promise.all([pending,perform()]))[0]}
  await perform();await wait(mobile?65:12)
 }
 async function type(t,value){
  const el=await seek(t);value=String(value)
  record(mobile?'tap and enter text':'Control+a and type',{target:t,value})
  if(mobile){await el.tap();await el.fill(value)}
  else{await p.keyboard.press('Control+a');await p.keyboard.type(value)}
  const observation=await el.evaluate(e=>({focus:document.activeElement===e,value:e.value}))
  record('input-observed',{target:t,...observation})
  if(String(observation.value)!==value)throw Error('unexpected input '+t+' '+JSON.stringify(observation))
 }
 async function key(k){record('key',{key:k});await p.keyboard.press(k);await wait(20)}
 async function picker(t,last){
  if(mobile)throw Error('no picker required for touch tasks')
  await seek(t);await key(last?'End':'Home')
 }
 async function closeDialog(){
  if(!await has(dialog))return
  if(mobile)await trigger('dialog[open] [aria-label="Close"]')
  else await key('Escape')
 }
 async function submit(){
  await trigger(enter)
  if(await has(enter)){await snap(chapter+'-submit-still-open');throw Error('still open after submit')}
 }
 async function upload(name,invalid=false){
  const source=path.isAbsolute(name)?name:path.join(input,name)
  const src=path.relative(here,source)
  record('import',{source:src})
  let t
  if(a){await trigger('header '+d('import'));t='#upload'}
  if(f){await trigger('#files');t='#import'}
  if(s||g){
   if(mobile)await trigger('header '+d(s?'open':'files'))
   t=(mobile?'dialog[open] ':'header ')+d('import')
  }
  const chooser=await trigger(t,'filechooser')
  await chooser.setFiles(source);await wait(110)
  if(!invalid&&a){await snap(chapter+'-import-preview');await submit()}
  if(!invalid&&await has(dialog))throw Error('import did not complete '+src)
 }
 async function deliver(stage,kind){
  const target=f?(kind==='json'?'#exportJson':'#exportCsv'):d(kind)
  if(!await has('dialog[open] '+target))await trigger(f?'#files':'header '+d('export'))
  const output=stage+'.'+(kind==='project'?'stackline.json':kind)
  const download=await trigger('dialog[open] '+target,'download')
  await download.saveAs(file(output))
  downloads.push({source:download.suggestedFilename(),path:output,kind,client,stage})
  record('saved download',{path:output})
  await closeDialog();write()
  return file(output)
 }
 async function save(title){
  await trigger(a?d('version'):f?'#save':s?d('save'):'header '+d('save'))
  await type(a?'#version-name':s?'dialog[open] input[name=label]':'#versionName',title)
  await submit()
 }
 async function undo(){
  if(!mobile)return key('Control+z')
  const sticky=s?'#quickUndo':g?'#compact [data-act=undo]':null
  if(sticky&&await has(sticky))await trigger(sticky)
  else await trigger(a||f||s?'#undo':'.sectionHead [data-act=undo]')
 }
 async function redo(){
  if(!mobile)return key('Control+Shift+z')
  await trigger(g?d('redo'):'#redo')
 }
 async function editNominal(value,label,cancel=false){
  if(editor)await trigger(row(3))
  await type(editor?'#nominal':col(3,'nominal'),value)
  await snap(label)
  if(editor){
   if(cancel)await trigger(a?'dialog[open] .footer [data-do=close]':'#cancel')
   else await submit()
  }else{
   if(mobile)await triggerPlain(row(3)+' '+(g?'small':'.partname span'),g)
   else await key('Enter')
   if(cancel)await undo()
  }
 }
 async function triggerPlain(t,go){
  // Defocus an inline field by tapping a non-interactive area of the row, never a row action.
  const area=go?'#compact span:first-child':'#now span:first-child'
  if(await has(area)){record('tap',{target:area});await q(area).tap()}
  else {
   const el=q(row(3)+' label span:visible')
   record('tap',{target:row(3)+' label span'})
   await el.tap()
  }
  await wait(55)
 }
 async function compare(label){
  if(s){
   if(!await has('#diff')){await trigger(comp);await submit()}
   if(await has('#diff details:not([open]) summary'))await trigger('#diff summary')
  }else await trigger(comp)
  await snap(label)
  if(!s)await closeDialog()
 }
 async function newDrawing(){
  if(a){await trigger(d('files'));await trigger('dialog '+d('new'))}
  if(f){await trigger('#files');await trigger('#newAssembly')}
  if(s){await trigger('header '+d('open'));await trigger('dialog '+d('new'))}
  if(g)await trigger('header '+d('new'))
  await type(a?'#aname':s?'dialog input[name=name]':'#assemblyName','Contact fit')
  await submit()
  await snap('C01-blank')
 }
 async function add(i,name,unit,direction,n,lo,hi){
  if(!(g&&i===0))await trigger(f?'#add':d('add'))
  const field=k=>editor?'#'+k:g?col(i,k):'dialog [name="'+k+'"]'
  await type(a?'#part-name':field('name'),name)
  if(direction<0){
   if(a||s)await trigger(a?'#direction [data-choice="-1"]':'dialog [data-dir="-1"]')
   else await picker(field('direction'),true)
  }
  if(unit==='µm'){
   if(a)await trigger('#unit [data-choice="µm"]')
   else await picker(field('unit'),true)
  }
  for(const [k,v] of Object.entries({nominal:n,lower:lo,upper:hi}))await type(field(k),v)
  if(g)await key('Enter');else await submit()
 }
 async function remove(i){
  await trigger(row(i)+(editor?'':s?' .more':' [data-act=options]'))
  await trigger(f?'#remove':'dialog '+d('remove'))
 }
 async function unitChange(toMicro){
  if(editor)await trigger(row(3))
  if(a)await trigger('#unit [data-choice="'+(toMicro?'µm':'mm')+'"]')
  else await picker(f?'#unit':col(3,'unit'),toMicro)
  if(editor)await submit()
 }

 try{
  await open()
  await snap('fresh')
  if(phase==='build'){
   chapter='C01'
   await newDrawing()
   await add(0,'Pilot bore','mm',1,10,0,0.003);await snap('C01-pilot')
   await add(1,'Shoulder','µm',-1,10000,-6,0);await snap('C01-contact')
  }
  if(phase==='limits'){
   chapter='C02';await upload('assembly.json');await snap('C02-assembly')
   if(editor)await trigger(row(4))
   if(a||s)await trigger(a?'#direction [data-choice="-1"]':row(4)+' [data-dir="-1"]')
   else await picker(f?'#direction':col(4,'direction'),true)
   if(editor)await submit()
   await snap('C03-negative');await undo();await snap('C03-restored')
   chapter='C03-offset';await upload('offset.json');await snap('C03-offset')
   chapter='C04';await upload('assembly.json');await snap('C04-before')
   if(editor)await trigger(row(1))
   await type(editor?'#lower':col(1,'lower'),'-0.005')
   await type(editor?'#upper':col(1,'upper'),'0.010')
   if(editor)await submit();else await key('Enter')
   await snap('C04-narrowed')
   await undo();if(!editor)await undo();await snap('C05-base')
   await unitChange(false);await snap('C05-mm')
   await unitChange(true);await snap('C05-micro')
  }
  if(phase==='validation'){
   chapter='C07';await upload('assembly.json');await snap('C07-opening')
   await add(5,'Trial spacer','µm',1,60,-3,4);await snap('C07-six')
   await remove(5);await snap('C07-back-to-five')
   await remove(3);await snap('C07-four');await undo();await snap('C07-undo')
   chapter='C08';await upload('invalid.json',true);await snap('C08-rejected-file')
   await closeDialog();await snap('C08-intact')
   if(editor)await trigger(row(0))
   await type(editor?'#lower':col(0,'lower'),'0.040')
   await snap('C08-invalid-manual')
   if(editor){await trigger(enter);await snap('C08-invalid-apply')}
   else{await key('Enter');await snap('C08-invalid-enter')}
   await type(editor?'#lower':col(0,'lower'),'-0.030')
   if(editor)await submit();else await key('Enter')
   await snap('C08-corrected')
  }
  if(phase==='handoff'){
   chapter='C06';await upload('assembly.json');await snap('C06-original')
   await save('Original');await snap('C06-original-saved')
   if(g){
    await trigger(row(1)+' [data-act=options]');await snap('C12-long-name');await closeDialog()
   }
   await editNominal(190,'C06-first-edit',true);await snap('C06-cancelled')
   await editNominal(190,'C06-second-edit');await snap('C06-applied')
   await compare('C06-comparison');await undo();await snap('C06-undo')
   await redo();await snap('C06-redo')
   await save('Revised');await snap('C06-revised-saved')
   await open(false);await snap('C09-reopened')
   if(s){
    await trigger(comp);await snap('C09-saved-names');await closeDialog()
   }else{
    await trigger(comp);await snap('C09-saved-names')
    if(!mobile){await picker(a?'#version-a':'#base',true);await snap('C09-versions-inspected')}
    await closeDialog()
   }
   chapter='C10-sender';await deliver('sender','csv')
   chapter='C11-sender';const payload=await deliver('sender','json')
   const project=a?await deliver('sender-project','project'):null
   await open(true);await snap('C11-clean')
   chapter='C11-receive';await upload(payload);await snap('C11-received')
   await editNominal(255,'C11-edit');await snap('C11-applied')
   await save('Receiver check');await snap('C11-check-saved')
   await undo();await snap('C11-restored')
   await deliver('receiver','json');await deliver('receiver','csv');await snap('C11-reexported')
   if(project){
    await open(true)
    chapter='extra-project';await upload(project);await snap('extra-project-received')
    await trigger(comp)
    if(!mobile)await picker('#version-a',true)
    await snap('extra-project-compare')
    await closeDialog()
   }
  }
  if(phase==='named'){
   chapter='named'
   await upload('assembly.json')
   await save('Original')
   // Navigate to the same part by its ranked contribution.
   const target=a?'#rank [data-i="3"]':f?'#ranking [data-index="3"]':s?'#impact [data-index="3"]':'#drivers [data-i="3"]'
   await trigger(target)
   await snap('contributor-focus')
   if(g&&!mobile)await key('Shift+Tab')
   await type(editor?'#nominal':col(3,'nominal'),190)
   if(editor)await submit()
   else if(!mobile)await key('Enter')
   else await trigger(s?'#now div:first-child':'#compact span:first-child')
   await snap('contributor-applied')
   if(!mobile){
    await save('Revised')
    await open(false)
    await trigger(comp)
    const x=a?'#version-a':s?'dialog select[name=base]':'#base'
    const y=a?'#version-b':s?'dialog select[name=target]':f?'#trial':'#target'
    const choose=async(sel,name)=>{
     const entries=await q(sel).evaluate(el=>Array.from(el.options,opt=>opt.textContent))
     const ix=entries.findIndex(t=>t.includes(name)&&!t.includes('drawing'))
     if(ix<0)throw Error('no '+name)
     await seek(sel);await key('Home')
     for(let i=0;i<ix;i++)await key('ArrowDown')
     record('selected',{sel,name,observed:await q(sel).evaluate(el=>el.selectedOptions[0].textContent)})
    }
    await choose(x,'Original');await choose(y,'Revised')
    if(s){await submit();if(await has('#diff details:not([open]) summary'))await trigger('#diff summary')}
    await snap('named-compare')
    if(g){
     await closeDialog();await trigger('header [data-act=open]');await snap('saved-files')
     await trigger('dialog [data-act=restore][data-i="1"]')
    }else await trigger(a?'dialog [data-do=restore]':f?'#openfrom':'#diff [data-do=restore]')
    await snap('named-restored')
    await undo();await snap('named-undo-restore')
    const drawing=await deliver('working','json')
    await open(true);await upload(drawing)
    await trigger(comp);await snap('received-compare')
    await closeDialog()
   }else{
    if(!s)await trigger(comp)
    else if(await has('#diff details:not([open]) summary'))await trigger('#diff summary')
    await snap('compare-before-swipe')
    const cdp=await ctx.newCDPSession(p)
    const swipe=async(x,start,end)=>{
     record('touch swipe',{x,start,end})
     for(let i=0;i<=14;i++){
      await cdp.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x,y:start+(end-start)*i/14}]})
      await wait(22)
     }
     await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
     await wait(385)
    }
    await swipe(Math.round(width*0.55),Math.round(height*0.80),Math.round(height*0.34))
    await snap('compare-after-swipe')
    if(!s)await closeDialog()
    await undo();await snap('touch-undo');await redo();await snap('touch-redo')
    await save('Revised');await snap('touch-saved')
   }
  }

  report.outcome='ran'
 }catch(err){
  const failure=String(err.stack)
  report.outcome='interrupted';report.failure={chapter,failure}
  console.log(alias,width,phase,chapter,failure.slice(0,500))
  try{await snap('stopped')}catch(other){report.failedCapture=String(other)}
 }finally{
  report.finished=now();write()
  if(ctx)await ctx.close()
  for(const stage of ['sender','receiver']){
   const media=['json','csv'].map(x=>fs.existsSync(file(stage+'.'+x))?stage+'.'+x:'-')
   if(media.every(x=>x==='-'))continue
   const run=spawnSync('python3',['-B',path.join(base,'judging','verify.py'),'clearance',...media],{cwd:dest,encoding:'utf8'})
   fs.writeFileSync(file(stage+'-verify.txt'),run.stdout+run.stderr)
   console.log(alias,width,stage,run.stdout.replace(/\n/g,' / '))
  }
  console.log(alias,width,phase,report.outcome,Object.keys(states).length,browserErrors.length)
 }
}
;(async()=>{
 b=await chromium.launch({headless:true,executablePath:process.env.CHROME||'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'})
 try{
  for(const alias of products){
   console.log(now(),alias)
   for(const phase of ['build','limits','handoff','validation','named']){
    for(const [w,h] of (['handoff','named'].includes(phase)?views:[views[0]])){
     if(process.env.PHASE&&!process.env.PHASE.split(',').includes(phase))continue
     if(process.env.WIDTH&&!process.env.WIDTH.split(',').includes(String(w)))continue
     await session(alias,w,h,phase)
    }
   }
  }
 } finally {await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

