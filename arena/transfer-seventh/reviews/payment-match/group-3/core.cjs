const fs=require('node:fs'),path=require('node:path')
const {launch,Case,products,root,json}=require('./browser.cjs')
const work=process.env.FOLDER||'core'
const oracle=JSON.parse(fs.readFileSync(path.join(root,'judging','oracle.json')))
const cases=[]
const source=alias=>JSON.parse(fs.readFileSync(path.join(root,alias,'ledger.json')))
class Trial extends Case{
 constructor(test,alias,width,id){super(test,alias,width,work);this.id=id;this.dir=path.join(this.dir,id);fs.mkdirSync(this.dir,{recursive:true});this.log.scenario=id}
 async record(key,expected,wait=100){
  const o=await this.observe(key,wait)
  const current=await this.p.evaluate(()=>{
    const rowData=[...document.querySelectorAll('#receipts button:is(.row,.record),#invoices button:is(.row,.record)')].filter(el=>el.getClientRects().length).map(e=>{
      const r=e.getBoundingClientRect(),center=[Math.floor(r.x+r.width/2),Math.floor(r.y+r.height/2)]
      return {text:e.innerText,label:e.getAttribute('aria-label'),title:e.title,pressed:e.getAttribute('aria-pressed'),bounds:[r.x,r.y,r.width,r.height],centerVisible:e.contains(document.elementFromPoint(...center))}
    })
    const book=Object.values(localStorage).map(s=>{try{return JSON.parse(s)}catch{return null}}).find(b=>b?.receipts&&b?.invoices&&b?.allocations)
    const el=document.activeElement
    return {rowData,stored:book||null,focusVisible:el.matches(':focus-visible'),focus:{id:el.id,tag:el.tagName,name:el.getAttribute('aria-label'),outline:getComputedStyle(el).outline,boxShadow:getComputedStyle(el).boxShadow},validation:document.querySelector('#amount').validationMessage}
  })
  Object.assign(o,current,{expected})
  const b=o.stored||source(this.alias)
  const links=b.allocations.map(a=>[a.receiptId,a.invoiceId,a.amountCents])
  const balance=(rows,idx)=>rows.map(r=>r.amountCents-links.filter(a=>a[idx]===r.id).reduce((s,a)=>s+a[2],0))
  const alloc=links.reduce((s,a)=>s+a[2],0)
  const expectedState=oracle.states[expected]
  o.computed={links,receiptRemaining:balance(b.receipts,0),invoiceRemaining:balance(b.invoices,1),allocated:alloc,historyLength:b.history.length,available:139875-alloc,owed:134875-alloc}
  const fields=['receiptRemaining','invoiceRemaining','allocated','available','owed']
  o.correspondsToOracle=(!!o.stored||expected==='S0')&&fields.every(k=>JSON.stringify(o.computed[k])===JSON.stringify(expectedState[k]))&&JSON.stringify(links.slice().sort())===JSON.stringify(expectedState.activeLinks.map(k=>oracle.links[k]).sort())
  if(!o.correspondsToOracle)console.error('state differs',this.alias,this.id,key,o.computed)
  this.flush();return o
 }
 async alloc(link){
  const [r,i,n]=oracle.links[link]
  await this.pair(r,i)
  await this.allocate((n/100).toFixed(2))
 }
 async checkInvalid(key,amount,state){
  const disabled=await this.loc('#amount').isDisabled()
  if(!disabled)await this.type('#amount',amount)
  const value=await this.loc('#amount').inputValue()
  const enabled=await this.loc(this.submit).isEnabled()
  if(enabled&&value===amount)await this.click(this.submit)
  const o=await this.record(key,state);o.trial={attempt:amount,value,enabled,disabled,submitted:enabled&&value===amount};this.flush()
 }
 async seek(selector,max=40){
  for(let j=0;j<=max;j++){
   const target=await this.p.evaluate(s=>{const el=document.activeElement;return {visible:el.matches(':focus-visible'),id:el.id,tag:el.tagName,ariaLabel:el.getAttribute('aria-label'),matches:el.matches(s)}},selector)
   this.log.actions.push({step:'keyboard focus',target})
   if(target.matches)return
   if(j<max)await this.p.keyboard.press('Tab')
  }
  throw Error('Keyboard focus never reached '+selector)
 }
 async reveal(id){
  const l=this.row(id)
  for(let n=0;n<8;n++){
   const pos=await l.evaluate(e=>{
    const r=e.getBoundingClientRect(),holder=e.closest('.rows')
    const box=holder.getBoundingClientRect(),scrollPanel=getComputedStyle(holder).overflowY==='auto'
    const top=scrollPanel?box.top:0,bottom=scrollPanel?box.bottom:(document.querySelector('#dock:not([hidden])')?.getBoundingClientRect()?.top??innerHeight)
    const y=(r.bottom+r.top)/2,x=innerWidth*0.4
    return {x,top,bottom,yt:r.top,yb:r.bottom,visible:e.contains(document.elementFromPoint(x,y)),scrollY:scrollY,panel:holder.scrollTop}
   })
   if(pos.visible&&pos.yt>=pos.top-3&&pos.yb<=pos.bottom+3)return true
   if(n>=4&&pos.visible)return true
   const delta=pos.yt<pos.top?pos.yt-pos.top:pos.yb-pos.bottom
   const height=pos.bottom-pos.top
   const start=delta>=0?pos.bottom-8:pos.top+8,end=start-Math.sign(delta||1)*Math.min(height-16,Math.max(23,Math.abs(delta)+16))
   const {x}=pos
   this.log.actions.push({step:'scroll by touch',id,pos,start,end,x})
   if(!this.cdp)this.cdp=await this.ctx.newCDPSession(this.p)
   const send=(type,y)=>this.cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]})
   await send('touchStart',start)
   for(let j=1;j<=9;j++){await send('touchMove',start+(end-start)*j/9);await this.p.waitForTimeout(22)}
   await this.p.waitForTimeout(130);await send('touchEnd',end);await this.p.waitForTimeout(160)
  }
  await this.observe('reveal-'+id+'-first-failure')
  throw Error('Row not visible by touch '+id)
 }
}
async function main(c){
 await c.fresh('source');await c.record('PM01-S0','S0')
 for(const side of ['receipts','invoices'])await c.filter(side)
 await c.record('PM01-Ari','S0')
 for(const side of ['receipts','invoices'])await c.filter(side,'')
 await c.pair();await c.record('PM02-before','S0')
 await c.allocate('123.45');await c.record('PM02-S1','S1')
 await c.alloc('b');await c.record('PM02-S2','S2')
 for(const side of ['receipts','invoices'])await c.filter(side)
 await c.record('PM03-filter','S2')
 await c.alloc('c');await c.record('PM03-S3','S3')
 await c.alloc('d');await c.record('PM03-S4','S4')
 for(const side of ['receipts','invoices'])await c.filter(side,'')
 await c.alloc('e');await c.record('PM03-S5','S5')
 await c.alloc('f');await c.record('PM06-S6','S6')
 await c.alloc('g');await c.record('PM06-M','M',500)
 await c.fresh('same context after closing tab',true);await c.record('PM06-reopened-M','M',420)
 await c.click(c.undo);await c.record('PM06-undo-S6','S6')
 await c.alloc('h');await c.record('PM06-H','H')
 for(const side of ['receipts','invoices'])await c.filter(side,'Atlas Co')
 await c.record('PM07-filtered-H','H')
 const h=await c.download('PM07-H')
 await c.record('PM08-filtered-H','H')
 await c.download('PM08-H','csv')
 await c.fresh('independent receiver');await c.record('PM09-clean','S0')
 await c.receive(h);await c.record('PM09-received-H','H',3650)
 await c.click(c.undo);await c.record('PM09-undo-S6','S6')
 await c.alloc('i');await c.record('PM09-S7','S7')
 await c.alloc('h');await c.record('PM09-S8','S8')
 await c.download('PM09-S8')
 await c.download('PM09-S8','csv')
}
async function negative(c){
 await c.fresh(c.id)
 await c.alloc('a')
 if(c.id==='PM04-receipt'){
  await c.pair('PAY-902','INV-2403')
  await c.record('before','S1');await c.checkInvalid('reject-5156','51.56','S1')
 }else{
  await c.alloc('b')
  if(c.id==='PM04-invoice'){
   await c.pair('PAY-903','INV-2402')
   await c.record('before','S2');await c.checkInvalid('reject-5156','51.56','S2')
  }else{
   await c.pair('PAY-903','INV-2403');await c.record('before','S2')
   for(const [key,v] of [['zero','0.00'],['negative','-1.00'],['empty','']])await c.checkInvalid(key,v,'S2')
   if(c.alias!=='W17'){
    const clear={W06:'button[data-clear="receipts"]',W36:'button[aria-label="Clear selected receipt"]',W15:'#PAY-903'}[c.alias]
    await c.click(clear)
    await c.checkInvalid('missing-receipt','1.00','S2')
   }
   await c.record('before-undo','S2');await c.download('PM05-S2')
   await c.click(c.undo);await c.record('after-undo','S1')
   return
  }
 }
 await c.download('after-rejection')
}
async function missing(c){
 await c.fresh('no selection')
 await c.checkInvalid('neither','1.00','S0')
 await c.click(c.row('PAY-903'));await c.checkInvalid('missing-invoice','1.00','S0')
 await c.fresh('only invoice')
 await c.click(c.row('INV-2403'));await c.checkInvalid('missing-receipt','1.00','S0')
}
async function keys(c){
 await c.fresh('keyboard-only')
 const k=c.p.keyboard
 for(const [side,id] of [['receipts','PAY-904'],['invoices','INV-2404']]){
  await c.seek('#'+side+' input[type=search]')
  await k.type(id);await c.record(side+'-query','S0')
  await k.press('Enter')
  if(await c.row(id).getAttribute('aria-pressed')!=='true'){
    await c.record(side+'-enter-focused-row','S0')
    await c.seek('#'+side+' button:is(.row,.record)')
    await k.press('Enter')
  }
 }
 await c.seek('#amount')
 await k.type('66.66');await c.record('before-K','S0')
 await k.press('Enter');await c.record('K','K')
 await c.seek(c.undo);await c.record('undo-focus','K')
 await k.press('Enter');await c.record('undo-S0','S0')
}
async function phone(c){
 await c.fresh('touch-only');await c.record('entry','S0')
 async function show(key,state,side,id){
  await c.view(side);await c.reveal(id);await c.record(key,state)
 }
 await c.reveal('PAY-902');await c.click(c.row('PAY-902'));await c.view('invoices')
 await c.reveal('INV-2402');await c.click(c.row('INV-2402'))
 await c.record('pair-1','S0')
 await c.allocate('123.45');await c.record('S1','S1',c.alias==='W06'?2300:200)
 await show('S1-receipt','S1','receipts','PAY-902')
 await show('S1-invoice','S1','invoices','INV-2402')
 await c.reveal('INV-2403');await c.click(c.row('INV-2403'))
 await c.record('pair-2','S1')
 await c.allocate('51.55');await c.record('S2','S2',c.alias==='W06'?2300:200)
 await show('S2-receipt','S2','receipts','PAY-902')
 await show('S2-invoice-2','S2','invoices','INV-2402')
 await show('S2-invoice-3','S2','invoices','INV-2403')
 await c.click(c.undo);await c.record('undo','S1',c.alias==='W06'?2300:200)
 await show('undo-invoice','S1','invoices','INV-2403')
 await show('undo-receipt','S1','receipts','PAY-902')
}
async function run(test,alias,width,id,task){
 if(process.env.SCENARIOS&&!process.env.SCENARIOS.split(',').includes(id))return
 const c=new Trial(test,alias,width,id)
 try{await task(c);console.log(alias,width,id,Object.keys(c.log.observations).length,c.log.actions.length,'actions',c.log.browserErrors.length,'errors')}
 catch(e){c.log.blocked=String(e);console.error(alias,width,id,Object.keys(c.log.observations).at(-1),e.message.slice(0,360));await c.observe('blocked').catch(()=>{})}
 finally{await c.end()}
}
launch(async test=>{
 for(const alias of process.env.ONLY?.split(',')||products){
  await run(test,alias,1440,'main',main)
  await run(test,alias,1440,'PM04-receipt',negative)
  await run(test,alias,1440,'PM04-invoice',negative)
  await run(test,alias,1440,'PM05',negative)
  await run(test,alias,1440,'PM05-selection',missing)
  await run(test,alias,1440,'PM10',keys)
  await run(test,alias,390,'PM11',phone)
  await run(test,alias,320,'PM12',phone)
 }
})
