const {P,R,read,write,join,now,aliases,sizes,run}=require('./core-client.cjs')
const fs=require('node:fs')
const oracle=read(join(P,'judging/oracle.json'))
const round=process.argv[3]||'core'
const usd=n=>Math.floor(n/100)+'.'+String(n%100).padStart(2,'0')
const choice=process.argv.slice(4)
function expected(d,state){
 const cmp=rs=>rs.map(v=>JSON.stringify(v)).sort().join('|')
 return cmp(d.allocations.map(x=>[x.receiptId,x.invoiceId,x.amountCents]))===cmp(oracle.states[state].activeLinks.map(k=>oracle.links[k]))
}
async function perform(open,a,branch,size){
const [width,height]=size,dir=join(R,round,a,branch)
fs.mkdirSync(dir,{recursive:true})
const o={alias:a,branch,size,at:now(),actions:[],contexts:[],browserErrors:[],downloads:[],screens:[],observations:[]}
const store=()=>write(join(dir,'record.json'),o)
let s=await open(a,size,o,branch),p=s.p
const phone=s.phone,kbd=branch==='keys'
const sel=z=>p.locator(z).first()
const btn=re=>p.getByRole('button',{name:re}).first()
const row=id=>sel('button[data-id="'+id+'"]:visible')
const undo=()=>sel(({W31:'#undo',W19:'#undoBtn',W28:'#back',W23:'[data-action=undo]'})[a]+':visible')
const submit=()=>sel(a==='W28'?'#submit':'#allocate')
const amount=()=>sel('#amount')
const wait=(ms=100)=>p.waitForTimeout(ms)
async function shot(name,ms=165){
 await wait(ms)
 let file=name+'.png'
 await p.screenshot({path:join(dir,file)})
 const info=await p.evaluate(()=>({
  text:document.body.innerText,fields:[...document.querySelectorAll('input,select,button[data-id]')].filter(x=>x.getClientRects().length).map(x=>({key:x.dataset.id||x.id||x.placeholder,value:x.tagName==='BUTTON'?x.innerText:x.value,selected:x.getAttribute('aria-pressed')})),
  scroll:[scrollX,scrollY],css:[innerWidth,innerHeight,visualViewport.scale],
  active:document.activeElement.id||document.activeElement.dataset.id||document.activeElement.tagName
 }))
 o.screens.push({at:now(),file,...info});s.log('screenshot',{file});store()
}
async function press(k){
 await p.keyboard.press(k)
 const focus=await p.evaluate(()=>{const e=document.activeElement,r=e.getBoundingClientRect(),c=getComputedStyle(e);return {target:e.dataset.id||e.id||e.getAttribute('aria-label')||e.innerText.slice(0,32),box:[r.x,r.y,r.width,r.height],outline:c.outline,shadow:c.boxShadow,focusVisible:e.matches(':focus-visible')}})
 s.log('key',{k,focus})
}
async function nav(el,target){
 for(let i=0;i<42;i++){
  if(await el.evaluate(e=>e===document.activeElement))return
  await press('Tab')
 }
 throw Error('Keyboard did not reach '+target)
}
async function point(el,target){
 const hit=await el.evaluate(e=>{
  const {x,y,width,height}=e.getBoundingClientRect()
  const a=Math.max(x,0),b=Math.min(x+width,innerWidth),c=Math.max(y,0),d=Math.min(y+height,innerHeight)
  if(b-a>=8&&d-c>=8)for(const q of [.5,.25,.75,.1,.9]){
   let X=Math.round((a+b)/2),Y=Math.round(c+(d-c)*q)
   if(e.contains(document.elementFromPoint(X,Y)))return [X,Y]
  }
  return {box:[x,y,width,height],scroll:scrollY}
 })
 if(Array.isArray(hit))return hit
 s.log('requires scroll',{target,...hit})
 return null
}
async function go(el,target,focus=false){
 if(kbd){
  await nav(el,target);s.log('arrived',{target})
  if(['PAY-904','INV-2404','Undo','Allocate','amount'].includes(target))await shot('focus-'+target,80)
  if(!focus)await press('Enter')
 }else if(phone){
  let xy=await point(el,target)
  if(!xy){
   await shot('before-scroll-'+o.screens.length)
   if(a==='W31'){
    const b=await el.boundingBox()
    if(b.y<0)await s.swipe(width-12,80,width-12,height-60)
    else await s.swipe(width-12,height-74,width-12,110)
   }else{
    const b=await el.boundingBox(),start=a==='W19'?height-20:a==='W28'?height-170:height-88
    const dest=a==='W19'?Math.round(height*.55):a==='W28'?160:199
    if(b.y<0)await s.swipe(50,dest,50,start)
    else await s.swipe(60,start,60,dest)
   }
   xy=await point(el,target)
   await shot('after-scroll-'+o.screens.length)
  }
  if(!xy)throw Error('target obscured after touch scroll '+target)
  await s.tap(...xy,target)
 }else{
  s.log('mouse',{target,box:await el.boundingBox()})
  await el.click()
 }
 await wait(phone?100:55)
}
async function type(el,target,value){
 await go(el,target,true)
 if(!(await el.evaluate(e=>document.activeElement===e)))throw Error('Unfocused '+target)
 const initial=await el.inputValue()
 if(initial){
  if(phone){for(const _ of initial)await press('Backspace')}
  else{await press('Control+a');await press('Backspace')}
 }
 if(value!=='')await p.keyboard.type(value,{delay:18})
 await wait(65)
 const observed=await el.inputValue()
 s.log('typed',{target,initial,value,observed})
 return observed
}
async function filter(side,value){
 const hint='Search '+side+'s'
 await type(p.getByPlaceholder(hint).first(),hint,value)
}
async function files(){
 if(a==='W28'||phone){
  const el=btn(/^Files/i)
  await go(el,'Files')
 }
}
async function download(label,state,ext='json'){
 await files()
 const el=ext==='json'?btn(/^(Save|Download).*JSON/i):btn(/^Export.*CSV/i)
 const [d]=await Promise.all([p.waitForEvent('download',{timeout:4500}),go(el,ext+' download')])
 const name=label+'.'+ext
 await d.saveAs(join(dir,name))
 let record={at:now(),file:name,suggested:d.suggestedFilename(),expected:state}
 if(ext==='json'){
  const doc=read(join(dir,name))
  record.allocated=doc.allocations.reduce((n,r)=>n+r.amountCents,0)
  record.count=doc.allocations.length
  record.history=doc.history.length
  record.linksMatch=state?expected(doc,state):null
  if(state&&!record.linksMatch)console.log(a,branch,name,'unexpected',record.allocated)
 }
 s.log('download',record)
 o.downloads.push(record)
 store()
 return name
}
async function receive(file){
 await s.context.close()
 s=await open(a,size,o,branch+'-receiver');p=s.p
 await wait(230);await files()
 const [fc]=await Promise.all([p.waitForEvent('filechooser',{timeout:4000}),go(btn(/^Open.*JSON/i),'open JSON')])
 await fc.setFiles(join(dir,file))
 s.log('filechooser',{file})
 await wait(310)
 const confirm=btn(/^Open workspace$/i)
 if(await confirm.isVisible()){await shot('open-confirm');await go(confirm,'open workspace confirmation')}
 await wait(450)
}
async function select(side,id){
 if(phone){
   if(a==='W31')await go(sel('#pick-'+side),'choose '+side)
   else if(!await row(id).isVisible()){
    const selector={W19:'button[data-tab='+side+'s]',W28:'#'+side+'Tab',W23:'button[data-tab='+side+']'}[a]
    await go(sel(selector),side+'s')
   }
 }
 const el=row(id)
 if(await el.getAttribute('aria-pressed')==='true'&&!phone){
  s.log('kept selection',{id});return
 }
 await go(el,id)
}
async function allocate(key,label,state,onlyInvoice=false){
 const [rid,iid,n]=oracle.links[key]
 if(!onlyInvoice)await select('receipt',rid)
 await select('invoice',iid)
 const v=await type(amount(),'amount',usd(n))
 await shot(label+'-before',85)
 if(v!==usd(n))throw Error('Amount field '+v+' expected '+usd(n))
 await go(submit(),'Allocate')
 await shot(label,350)
 await download(label,state)
}
async function back(label,state){
 await go(undo(),'Undo')
 await shot(label,280);await download(label,state)
}
async function s1(){await allocate('a','S1','S1')}
async function s2(){await s1();await allocate('b','S2','S2',true)}
async function bad(label,value,state){
 const v=await type(amount(),'amount',value)
 await shot(label+'-attempt',60)
 if(v!==value)s.log('actual amount differs, decline proposal',{label,value,v})
 else if(await submit().isDisabled())s.log('unavailable submit',{label,v})
 else await go(submit(),'Allocate invalid '+label)
 await shot(label)
 await download(label,state)
}
async function runMain(){
 await shot('S0')
 await download('S0','S0')
 await filter('receipt','Ari Lee');await filter('invoice','Ari Lee');await shot('ari-before')
 await filter('receipt','');await filter('invoice','')
 await s2()
 await filter('receipt','Ari Lee');await filter('invoice','Ari Lee');await shot('ari-after')
 await allocate('c','S3','S3')
 await allocate('d','S4','S4')
 await filter('receipt','');await filter('invoice','');await shot('cleared')
 await allocate('e','S5','S5');await allocate('f','S6','S6');await allocate('g','M','M')
 await wait(850);p=await s.reopen()
 await shot('reopened-M',550);await download('reopened-M','M')
 await back('undo-M','S6')
 await allocate('h','H','H')
 await filter('receipt','Atlas Co');await filter('invoice','Atlas Co')
 await shot('atlas-json')
 const file=await download('H-filtered','H')
 await shot('atlas-csv')
 await download('H-filtered','H','csv')
 await receive(file);await shot('received-H',1000);await download('received-H','H')
 await back('undo-H','S6');await allocate('i','S7','S7');await allocate('h','S8','S8')
 await download('S8','S8','csv')
}
async function correction(){
 await s1()
 async function entry(){
  if(a==='W19')await go(sel('#matches .match'),'edit allocation')
  if(a==='W23')await go(sel('#review'),'Allocations')
  if(a==='W28'){await go(sel('#history'),'Allocations');await go(sel('#matches [data-index]'),'Edit')}
 }
 async function close(){
  const btnClose=btn(/Close allocations/i)
  if(await btnClose.isVisible())await go(btnClose,'close allocations')
 }
 await entry();await shot('review')
 if(a==='W19'||a==='W28'){
  await type(sel(a==='W19'?'#amount':'#change'),'edit amount','120.00')
  await go(sel(a==='W19'?'#allocate':'#apply'),'save amount')
  await close();await shot('updated');await download('updated')
  await back('undo-edit','S1');await entry()
 }
 await go(sel(a==='W19'||a==='W28'?'#remove':'[data-remove]'),'Remove')
 await shot('removed');await close();await download('removed','S0')
 await back('undo-remove','S1')
 if(a==='W31'||a==='W23'){
  await entry();await go(sel('[data-remove]'),'Remove');await close()
  await select('receipt','PAY-902');await select('invoice','INV-2402')
  await type(amount(),'amount','120.00');await go(submit(),'Allocate')
  await shot('updated');await download('updated')
 }
}
async function phoneRun(){
 await shot('S0')
 await s1()
 await wait(3400)
 await shot('visible-before-search')
 await filter('invoice','INV-2403')
 await shot('search-id')
 await allocate('b','S2','S2',true)
 if(a==='W31'){
   await go(sel('#pick-receipt'),'open receipts after S2')
   await shot('full-receipt',370)
   await go(btn(/Close receipts/i),'close receipts')
   await go(sel('#pick-invoice'),'open invoices after S2')
   await shot('partial-invoices',370)
   await go(btn(/Close invoices/i),'close invoices')
 }else{await shot('settled-S2',4200)}
 await back('undo','S1')
 if(a==='W31'){
  await go(sel('#pick-invoice'),'verify both invoice balances')
  await shot('invoices')
  await go(btn(/Close invoices/i),'close invoice picker')
  await go(sel('#pick-receipt'),'verify receipt balance')
  await shot('receipts')
 }else{
  for(const side of ['invoice','receipt']){
   const target={W19:'button[data-tab='+side+'s]',W28:'#'+side+'Tab',W23:'button[data-tab='+side+']'}[a]
   await go(sel(target),side+'s')
   await shot(side+'s')
  }
 }
}
try{
 await wait(180)
 if(branch==='main')await runMain()
 if(branch==='receipt-limit'){
  await s1();await select('invoice','INV-2403');await bad('receipt-over','51.56','S1')
 }
 if(branch==='invoice-limit'){
  await s2();await select('receipt','PAY-903');await select('invoice','INV-2402')
  await bad('invoice-over','51.56','S2')
 }
 if(branch==='nonpositive'){
  await s2();await select('receipt','PAY-903');await select('invoice','INV-2403')
  await bad('zero','0.00','S2');await bad('negative','-1.00','S2');await bad('blank','','S2')
  await back('diagnostic','S1')
 }
 if(branch==='missing'){
  await select('receipt','PAY-903');await bad('no-invoice','1.00','S0')
  await s2()
  if(a==='W31')await go(btn(/^Clear$/i),'clear selection')
  else if(a==='W23')await go(row('INV-2403'),'deselect invoice')
  else await receive('S2.json')
  await shot('selection-state')
  if((await sel('[data-id^="INV-"][aria-pressed=true]').count())===0){
    await select('receipt','PAY-903')
    await bad('no-invoice-S2','1.00','S2')
    await back('missing-diagnostic','S1')
  }else s.log('both records retained on import',{})
 }
 if(branch==='keys'){await shot('S0');await allocate('j','K','K');await back('undo','S0')}
 if(branch==='correction')await correction()
 if(phone)await phoneRun()
 o.finished=now()
}catch(e){o.error=String(e);o.stack=e.stack;await shot('stopped').catch(()=>{})}
finally{
 store()
 console.log(a,branch,o.downloads.map(x=>x.allocated??'csv').join(','),o.error?.slice(0,220)||'done')
 await s.context.close()
}
}
async function main(){
for(const a of aliases){
 if(choice.length&&!choice.includes(a))continue
 await run(async open=>{
 for(const branch of ['main','receipt-limit','invoice-limit','nonpositive','missing','keys','390','320','correction']){
  if(choice.some(x=>!aliases.includes(x))&&!choice.includes(branch))continue
  await perform(open,a,branch,sizes[branch==='390'?1:branch==='320'?2:0])
 }
 })
}
}
main()
