'use strict'
const fs=require('node:fs'), path=require('node:path'), {chromium}=require('playwright')
const base=path.resolve(__dirname,'../..'), out=path.resolve(__dirname,process.env.RUN||('replay-'+Date.now()))
const aliasOrder=['Z19','Z27','Z29','Z10'], sizes=[[1440,900],[390,640],[320,480]]
const source='https://review-meter.test/', edit='tbody button[aria-label^="Edit 2026-06-05 18:00"]',saveButton='#editor button.primary'
const json=p=>JSON.parse(fs.readFileSync(p,'utf8')),write=(p,d)=>fs.writeFileSync(p,JSON.stringify(d,null,2)+'\n'),note='照片, "北門"\n已核'
const pause=(ms=65)=>new Promise(r=>setTimeout(r,ms))
const fixture=name=>path.resolve(base,'judging','meter',name+'.json')
async function run(b,alias,width,height){
 const dir=path.join(out,alias,''+width)
 fs.mkdirSync(dir,{recursive:true})
 if(fs.existsSync(path.join(dir,'journal.json'))) throw Error('Use a new RUN directory to preserve evidence.')
 const mobile=width<500, opts={locale:'en-US',timezoneId:'Asia/Taipei',viewport:{width,height},deviceScaleFactor:1,hasTouch:mobile,isMobile:mobile,acceptDownloads:true,offline:true}
 const journal={alias,width,height,browser:b.version(),opts,started:new Date().toISOString(),events:[],screens:{},browserErrors:[],errors:[],downloads:[]}
 const store=()=>write(path.join(dir,'journal.json'),journal)
 const contexts=[]
 let check='M01',client='migration',p
 const log=(action,data={})=>journal.events.push({check,client,action,...data})
 const fresh=async(name,entry=alias)=>{
  const c=await b.newContext(opts)
  contexts.push(c)
  const origin={entry}
  await c.route('**/*',async route=>{
    const url=new URL(route.request().url())
    if(!url.href.startsWith(source)||!['/index.html','/log.js','/log.css'].includes(url.pathname))return route.abort()
    const resource=path.join(base,origin.entry,url.pathname.slice(1))
    await route.fulfill({path:resource,headers:{'cache-control':'no-store'}})
  })
  const open=async()=>{
   client=name
   const tab=await c.newPage()
   tab.setDefaultTimeout(3100)
   tab.on('pageerror',e=>journal.browserErrors.push({client:name,check,message:e.message}))
   tab.on('console',m=>{if(m.type()==='error')journal.browserErrors.push({client:name,check,message:m.text()})})
   await tab.goto(source+'index.html');p=tab
   await p.evaluate(()=>document.fonts.ready)
   log('open',{entry:origin.entry,source:p.url()})
  }
  await open()
  return {c,open,origin}
 }
 const q=s=>p.locator(s), focus=async()=>p.evaluate(()=>{const e=document.activeElement;return e?.id||e?.getAttribute('aria-label')||e?.tagName+' '+e?.innerText?.slice(0,20)})
 const shot=async(name)=>{
   await pause()
   const d=await p.evaluate(()=>{
    const el=s=>document.querySelector(s),arr=s=>[...document.querySelectorAll(s)]
    const rect=e=>{if(!e)return null;const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height,e.scrollWidth,e.scrollHeight,e.scrollTop]}
    const info=e=>e?(e.id||e.getAttribute('aria-label')||e.innerText.slice(0,36)||e.tagName):null
    const dialog=el('dialog[open]'),active=document.activeElement
    return {at:new Date().toISOString(),viewport:[innerWidth,innerHeight],documentWidth:document.documentElement.scrollWidth,scrollY,focus:info(active),focusRect:rect(active),status:el('#status')?.innerText,error:el('#error')?.innerText,meter:el('#meter')?.value,meters:arr('#meter option').map(e=>[e.value,e.textContent]),rows:arr('tbody tr').map(e=>({text:e.innerText,edit:info(e.querySelector('button[aria-label^="Edit "]')),rect:rect(e)})),body:document.body.innerText,dialog:dialog&&{id:dialog.id,rect:rect(dialog),text:dialog.innerText,fields:arr('dialog[open] input,dialog[open] textarea,dialog[open] select,dialog[open] button').filter(e=>e.getClientRects().length).map(e=>[info(e),e.value,rect(e)])}}
   })
   await p.screenshot({path:path.join(dir,name+'.png'),timeout:6000})
   journal.screens[name]=d;log('screenshot',{name,focus:d.focus,meter:d.meter});store()
   return d
 }
 const keyboardTo=async(selector)=>{
   const t=q(selector);await t.waitFor({state:'visible'})
   const trace=[]
   for(let i=0;i<85;i++){
    const nav=await t.evaluate(e=>{
      const a=document.activeElement
      if(a===e)return {active:true}
      const rev=a!==document.body && !!(e.compareDocumentPosition(a)&Node.DOCUMENT_POSITION_FOLLOWING)
      return {key:rev?'Shift+Tab':'Tab',from:a?.id||a?.getAttribute('aria-label')||a?.tagName+' '+a?.innerText?.slice(0,12)}
    })
    if(nav.active){log('focus by keyboard',{selector,trace});return}
    trace.push(nav);await p.keyboard.press(nav.key)
   }
   log('unreached by keyboard',{selector,trace});throw Error('Tab navigation missed '+selector)
 }
 const act=async(selector)=>{
   const t=q(selector);await t.waitFor({state:'visible'})
   const before=await t.evaluate(e=>{let r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]})
   if(mobile){log('tap',{selector,before});await t.tap()}
   else {await keyboardTo(selector);log('Enter',{selector,before});await p.keyboard.press('Enter')}
   await pause(36)
 }
 const picker=async(value,sel='#meter')=>{
  const t=q(sel),old=await t.inputValue()
  if(value===old){log('already selected',{sel,value});return}
  if(mobile){
   await act(sel);await t.selectOption({value});log('native option',{sel,old,value})
  }else{
   await keyboardTo(sel)
   const n=await t.evaluate((e,v)=>[e.selectedIndex,[...e.options].findIndex(o=>o.value===v)],value)
   if(n[1]<0)throw Error('Missing option '+value)
   const key=n[1]>n[0]?'ArrowDown':'ArrowUp'
   for(let i=0;i<Math.abs(n[0]-n[1]);i++)await p.keyboard.press(key)
   log('select by key',{sel,old,value,key,count:Math.abs(n[0]-n[1])})
  }
  await pause(45)
  if((await t.inputValue())!==value)throw Error('Wrong meter '+await t.inputValue()+' for '+value)
 }
 const field=async(sel,value)=>{
   if(sel==='#at'){
    if(!mobile)await keyboardTo(sel)
    await q(sel).fill(value);log('native datetime-local fill',{sel,value})
   }else{
    if(mobile){await act(sel);await q(sel).fill(value);log('touch field + text',{sel,value})}
    else{
     await keyboardTo(sel);await p.keyboard.press('Control+a')
     if(sel==='#note'){
       const lines=value.split('\n');for(const [i,line] of lines.entries()){if(i)await p.keyboard.press('Enter');await p.keyboard.insertText(line)}
     }else await p.keyboard.type(value)
     log('keyboard text',{sel,value})
    }
   }
   if((await q(sel).inputValue())!==value)throw Error('Field mismatch '+sel+' '+await q(sel).inputValue())
 }
 const fileAction=async(sel)=>{
   if(!await q(sel).isVisible())await act('button#files:visible,button#fileButton:visible')
   await act(sel)
 }
 const load=async(file,choice='replace',prefix='')=>{
   log('choose file',{file:path.basename(file),choice})
   const [chooser]=await Promise.all([p.waitForEvent('filechooser',{timeout:6500}),fileAction('#open')])
   await chooser.setFiles(file)
   if(choice==='conflict'){await p.getByText(/Could not open/i).first().waitFor();return}
   await q('#replace').waitFor({state:'visible'})
   if(prefix)await shot(prefix)
   await act(choice==='replace'?'#replace button[value=replace]':'#replace button:not(.primary)')
   await q('#replace').waitFor({state:'hidden'});await pause(70)
 }
 const download=async(name,ext='json')=>{
   const [f]=await Promise.all([p.waitForEvent('download',{timeout:8000}),fileAction(ext==='json'?'#backup':'#csv')])
   const file=name+'.'+ext, dest=path.join(dir,file)
   await f.saveAs(dest)
   journal.downloads.push({check,client,file,suggested:f.suggestedFilename()});log('downloaded',{file});store()
   return dest
 }
 const closeEditor=async(s)=>{await act(s);await q('#editor').waitFor({state:'hidden'});await pause(50)}
 const undo=async()=>{await act('#undo');await pause(100)}
 const add=async(at,total,first=false)=>{
   await act('#add')
   if(first){await field('#newId','PV-2');await field('#newName','Pump')}
   await field('#at',at);await field('#total',total)
 }
 const correct=async(prefix,open=true)=>{
  if(open)await act(edit)
  await shot(prefix+'-opened')
  await field('#total','435.485');await field('#note',note);await shot(prefix+'-pending')
 }
 const saveCorrection=async(prefix)=>{
  await closeEditor(saveButton)
  await shot(prefix+'-saved')
 }
 const repeatCorrection=async(prefix,fromReview=false)=>{
   await correct(prefix+'-cancel',!fromReview);await closeEditor('#cancel');await shot(prefix+'-cancelled')
   if(!await q(edit).isVisible())throw Error('cannot return to n5 after cancellation')
   await correct(prefix+'-first');await saveCorrection(prefix+'-first')
   await undo();await shot(prefix+'-undo')
   await correct(prefix+'-repeat');await saveCorrection(prefix+'-repeat')
 }
 const reload=async()=>{await p.reload();log('reload');await pause(60)}
 const end=async()=>{const c=p.context();await c.close();log('close context')}
 const review=async(prefix,openTarget=false)=>{
  await act(alias==='Z19'?'#unusual':'#review');await shot(prefix+'-review')
  if(alias==='Z27'){
   for(let i=0;i<2&&!await q('#detail button[aria-label^="Edit 2026-06-05 18:00"]').count();i++){await act('#next');await shot(prefix+'-next'+(i+1))}
   if(openTarget)await act('#detail button[aria-label^="Edit 2026-06-05 18:00"]')
   else await act('#closeDetail')
  }else if(alias==='Z29'){
    for(let i=0;i<2&&!await q(edit).evaluate(e=>document.activeElement===e);i++){await act('#review');await shot(prefix+'-next'+(i+1))}
    if(openTarget)await act(edit)
  }else if(openTarget)await act(edit)
  else await act(alias==='Z10'?'#all':'#unusual')
 }

 try{
  const prior=await fresh('migrate','original/baseline')
  await shot('M01-original-house');await load(fixture('garden'));await shot('M01-original-garden')
  await repeatCorrection('M01-original')
  await download('M01-original')
  prior.origin.entry=alias;log('change only served static resources',{to:alias,source:p.url()})
  await reload();await shot('M01-upgrade');await download('M01-upgrade')
  await picker('P-5');await shot('M01-upgrade-empty-meter');await end()
  await fresh('sample');await shot('M01-H1');await picker('G1');await shot('M01-G1');await download('M01-sample');await end()
  check='M02';await fresh('garden');const main=p
  await load(fixture('garden'),'replace','M02-choose')
  for(const id of ['N-7','N-8','L-4','P-5','N-7']){await picker(id);await shot('M02-'+id+(id==='N-7'&&journal.screens['M02-N-7']?'-back':''))}
  check='M03';await review('M03');await act(edit);await shot('M03-suspect');await closeEditor('#cancel')
  check='M04';await shot('M04-n7');await fresh('separate-house');await shot('M04-house');await end();p=main;client='garden';await shot('M04-still-garden')
  check='M05';await repeatCorrection('M05');await download('M05-corrected')
  check='M06';await add('2026-06-03T06:00','408.625');await shot('M06-backfill-pending');await closeEditor(saveButton);await shot('M06-backfill');await download('M06-backfill')
  await undo();await shot('M06-undone');await add('2026-06-05T18:00','436.123');await act(saveButton);await shot('M06-duplicate')
  if(await q('#editor').isVisible())await closeEditor('#cancel')
  else await undo()
  await download('M06-after-duplicate')
  check='M07';await act(edit);await picker('N-8','#target');await field('#at','2026-06-05T18:23');await shot('M07-move-pending')
  await closeEditor(saveButton);await picker('N-8');await shot('M07-destination');await download('M07-moved')
  await picker('N-7');await shot('M07-source');await undo();await picker('N-7');await shot('M07-move-undone');await download('M07-move-undone')
  await act(edit);await closeEditor('#remove');await shot('M07-deleted');await download('M07-deleted')
  await undo();await shot('M07-delete-undone');await download('M07-delete-undone')
  check='M08';const pump=await fresh('pump')
  await load(fixture('empty'));await shot('M08-empty')
  await add('2026-07-12T15:24','0',true);await shot('M08-create');await closeEditor(saveButton);await shot('M08-zero')
  await p.close();log('close page');await pump.open();await shot('M08-reopen')
  await add('2026-07-13T15:24','1.275');await closeEditor(saveButton);await shot('M08-next');await download('M08-pump');await end()
  p=main;client='garden';check='M09'
  await load(fixture('garden'),'cancel','M09-cancel-dialog');await shot('M09-cancelled');await download('M09-cancelled')
  await load(fixture('conflict'),'conflict');await shot('M09-conflict');await download('M09-rejected')
  await load(fixture('empty'));await shot('M09-empty');await download('M09-empty');await undo();await shot('M09-undo');await download('M09-undo')
  check='M10';await reload();await shot('M10-reloaded');await download('M10-first','csv')
  check='M11';const file=await download('M11-first')
  await fresh('receiver');await shot('M11-clean');await load(file,'replace','M11-receiving')
  await shot('M11-received');await reload();await shot('M11-reloaded')
  await act(edit);await shot('M11-before-edit');await field('#total','403.485');await shot('M11-pending');await closeEditor(saveButton)
  await shot('M11-next-saved');await download('M11-next-saved');await undo();await shot('M11-undone')
  await download('M11-reexport');await download('M11-reexport','csv');await end()
  check='M12';await fresh('return-to-work');await load(fixture('garden'))
  await picker('N-8');await shot('M12-same-name');await picker('N-7');await shot('M12-target')
  await review('M12',true);await repeatCorrection('M12',true)
  await picker('L-4');await shot('M12-L-4');await download('M12-final')
  journal.finished=new Date().toISOString();store()
  console.log(alias,width,'complete',Object.keys(journal.screens).length,'states',journal.downloads.length,'downloads',journal.browserErrors.length,'errors')
 }catch(e){
  journal.errors.push({check,client,error:e.stack});console.log(alias,width,check,e.stack?.slice(0,950))
  try{await shot('STOP-'+check)}catch(err){journal.errors.push({check,client,error:String(err)})}
  store(); process.exitCode=1
 }finally{await Promise.all(contexts.map(c=>c.close().catch(()=>{})))}
}
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox','--disable-gpu']})
 try{for(const id of aliasOrder.filter(id=>!process.env.ONLY||process.env.ONLY.split(',').includes(id))){
 await Promise.all(sizes.filter(([w])=>!process.env.WIDTHS||process.env.WIDTHS.split(',').includes(''+w)).map(([w,h])=>run(b,id,w,h)))
 if(process.exitCode)break
 }}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

