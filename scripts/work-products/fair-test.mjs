import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import vm from 'node:vm'
import {work,open,audit,done,download} from './helpers.mjs'
import {enlargeText} from '../../skills/productive-ui/scripts/text-enlargement.mjs'
const app='fairshare'
const fixture=JSON.parse(await readFile('docs/apps/'+app+'/sample.json','utf8'))
const Fair=vm.runInNewContext(await readFile('docs/apps/fairshare/model.js','utf8')+'\nFair')
const saved=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('fairshare.receipt')))
const totals=p=>p.locator('.person b').allTextContents()
const sum=a=>a.reduce((a,b)=>a+b,0)
try{
 const tiny={...fixture,items:Array.from({length:99},()=>({name:'Tiny',amount:1,shares:[1,1,1]})),discount:0,expected:99}
 const repeated=Fair.verify(tiny)
 assert.equal(repeated.net.join(','),'33,33,33')
 console.log('99 one-cent dishes',repeated.net)
 const more={...tiny,items:tiny.items.map(i=>({...i,shares:[2,1,0]}))}
 assert.equal(Fair.verify(more).net.join(','),'66,33,0')
 let count=0
 for(const n of [2,3,5,17,50])for(const price of [1,2,7,23,100,102,475,10001,438189341])for(const discount of [0,1,1250,5000,9999,10000]){
  const people=Array.from({length:n},(_,i)=>'Diner '+i)
  const items=Array.from({length:15},(_,r)=>({name:'Dish '+r,amount:price+r,shares:people.map((_,j)=>(j*7+r)%11)}))
  const result=Fair.split({...fixture,people,items,mode:'percent',discount})
  assert(result.net.every(v=>v>=0))
  assert.equal(sum(result.net),sum(items.map(i=>i.amount))-Math.round(sum(items.map(i=>i.amount))*discount/10000))
  result.rows.forEach((row,i)=>{
   assert.equal(sum(row),items[i].amount)
   row.forEach((amt,j)=>{
    const ideal=items[i].amount*items[i].shares[j]/sum(items[i].shares)
    assert(amt===Math.floor(ideal)||amt===Math.ceil(ideal))
   })
  })
  count++
 }
 console.log(count,'receipt cases')
 const party={...fixture,people:['Jo','Ash','Kai','Lin'],discount:0,expected:4001,
   items:[{name:'Dinner',amount:4001,shares:[1,1,1,1]}],paid:[2601,0,1400,0]}
 const {settlement,net}=Fair.verify(party)
 const spending=party.paid.slice()
 for(const {from,to,amount} of settlement.transfers){
  assert(amount>0&&Number.isSafeInteger(amount))
  spending[from]+=amount
  spending[to]-=amount
 }
 assert.deepEqual(spending,[1001,1000,1000,1000])
 assert.equal(Fair.verify({...party,paid:net}).settlement.transfers.length,0)
 assert.equal(Fair.verify({...party,paid:[4002,0,0,0]}).settlement.gap,-1)
 assert.throws(()=>Fair.verify({...party,paid:[26.01,0,1400,0]}))
 assert.throws(()=>Fair.verify({...party,paid:[4001]}))
 for(const [w,h] of [[1440,900],[390,844],[320,568],[390,610],[320,480]]){
  const p=await open(app,w,h)
  const id='fair-'+w+'-'+h
  const tap=sel=>w<600?p.tap(sel):p.click(sel)
  await audit(p,id,'#welcome','button','h2')
  await tap('[data-create]')
  await p.fill('#name','Sunday noodles')
  await p.fill('#expected','40.50')
  await tap('#newDiner')
  for(const [i,name] of fixture.people.entries())await p.locator('.name').nth(i).fill(name)
  await tap('#apply')
  for(const [idx,row] of fixture.items.entries()){
   await tap('#add')
   await p.fill('#dish',row.name)
   await p.fill('#price',(row.amount/100).toFixed(2))
   for(const [i,value] of row.shares.entries())if(value!==1)await p.fill('#share'+i,String(value))
   if(!idx&&w===320)await audit(p,'fair-form','#panel','.share','label')
   await tap('#apply')
  }
  assert(await p.locator('#export').isDisabled())
  await tap('#discount')
  await p.fill('#value','3.00')
  await tap('#apply')
  assert.deepEqual((await saved(p)).bill,fixture)
  await tap('[data-person="0"]')
  await p.evaluate(()=>window.scrollTo(0,0))
  await p.mouse.move(0,0)
  await audit(p,id+'-editing','#work','#items article','#title')
  assert.deepEqual(await totals(p),['$13.87','$12.88','$13.75'])
  await tap('[data-index="3"][data-diner="2"]')
  assert.deepEqual((await saved(p)).bill.items[3].shares,[1,1,0])
  if(w<600)await tap('#undo');else await p.keyboard.press('Control+z')
  assert.deepEqual((await saved(p)).bill,fixture)
  await tap('[data-index="1"][data-diner="1"]')
  await p.locator('.error').waitFor()
  assert.deepEqual((await saved(p)).bill,fixture)
  await tap('[data-item="0"]')
  await p.fill('#share0','3')
  await tap('#apply')
  await p.context().setOffline(true);await p.reload()
  assert.deepEqual((await saved(p)).bill.items[0].shares,[3,1,0])
  await p.context().setOffline(false)
  await tap('#undo')
  assert.deepEqual((await saved(p)).bill,fixture)
  if(w<600){
   await tap('#jump')
   assert(new URL(p.url()).hash==='#totals')
   await p.context().setOffline(true);await p.reload()
   assert.deepEqual(await totals(p),['$13.87','$12.88','$13.75'])
   await p.context().setOffline(false)
  }
  const csv=await download(p,'#export','bill.csv')
  assert(csv.includes('"40.50","13.87","12.88","13.75"'))
  await tap('#files')
  const copy=JSON.parse(await download(p,'#backup','bill.json'))
  const q=await open(app,w,h)
  await q.setInputFiles('#load',work+'/bill.json')
  await q.waitForSelector('.item')
  assert.deepEqual(await saved(q),copy)
  await q.click('#discount')
  await q.selectOption('#kind','percent')
  await q.fill('#value','12.50')
  await q.click('#apply')
  assert.equal(await q.textContent('#net'),'$38.06')
  await q.click('#undo')
  assert.deepEqual((await saved(q)).bill,fixture)
  await q.click('[data-item="1"]');await q.click('#delete');await q.click('#undo')
  assert.deepEqual((await saved(q)).bill,fixture)
  await q.setInputFiles('#load',{name:'wrong.json',mimeType:'application/json',buffer:Buffer.from('{}')})
  await q.waitForSelector('#warning')
  assert.deepEqual((await saved(q)).bill,fixture)
  // A breakdown belongs to the diner, even if a preceding diner leaves.
  const choose=selector=>w<600?q.tap(selector):q.click(selector)
  const current=()=>q.locator('.person[aria-expanded=true] strong').textContent()
  await choose('.person[data-person="1"]')
  await choose('#settings')
  await choose('#names .remove')
  await choose('#apply')
  assert.equal(await current(),'Ash')
  await q.reload()
  assert.equal(await current(),'Ash')
  await choose('#undo')
  assert.equal(await current(),'Ash')
  if(w<600)await choose('#jump')
  await choose('#payments')
  if(w===1440){
   await q.keyboard.type('29.99')
   await q.keyboard.press('Control+z')
   assert.equal(await q.inputValue('#paid0'),'')
   await q.keyboard.press('Control+Shift+z')
   assert.equal(await q.inputValue('#paid0'),'29.99')
  }
  await q.fill('#paid0','30')
  await q.fill('#paid2','10.49')
  assert(await q.isDisabled('#apply'))
  assert.equal(await q.textContent('#remaining'),'$0.01 left to assign')
  await choose('[data-rest="2"]')
  assert.equal(await q.inputValue('#paid2'),'10.50')
  if(w===320&&h===480)await audit(q,'fair-payments','#panel','.payment','label')
  await choose('#apply')
  const plan=()=>q.locator('#transfers .row').allInnerTexts()
  const expected=['Ash pays Jo\n$12.88','Kai pays Jo\n$3.25']
  assert.deepEqual(await plan(),expected)
  const paid=await saved(q)
  assert.deepEqual(paid.bill.paid,[3000,0,1050])
  if(w===320&&h===480)await audit(q,'fair-settle','#plan','#transfers .row','#planTitle')
  await q.context().grantPermissions(['clipboard-read','clipboard-write'])
  await choose('#copy')
  await q.getByText('Copied',{exact:true}).waitFor()
  assert.equal(await q.evaluate(()=>navigator.clipboard.readText()),'Sunday noodles · USD $40.50\nAsh pays Jo $12.88\nKai pays Jo $3.25')
  assert.equal(await download(q,'#export','paid.csv'),csv)
  await choose('#payments')
  await choose('#apply')
  assert.deepEqual(await saved(q),paid)
  await choose('[data-index="3"][data-diner="2"]')
  assert.deepEqual(await plan(),['Ash pays Jo\n$13.94','Kai pays Jo\n$1.14'])
  await choose('#undo')
  await choose('#discount')
  await q.fill('#value','2.99')
  await choose('#apply')
  assert(await q.isHidden('#copy'))
  assert.deepEqual(await plan(),[])
  await choose('#undo')
  await q.context().setOffline(true)
  await q.reload()
  assert.deepEqual(await plan(),expected)
  await q.context().setOffline(false)
  await choose('#files')
  await download(q,'#backup','paid.json')
  const r=await open(app,w,h)
  await r.setInputFiles('#load',work+'/paid.json')
  await r.waitForSelector('#plan')
  assert.deepEqual(await saved(r),paid)
  await r.click('#payments')
  await r.click('#clearPaid')
  assert(await r.isHidden('#plan'))
  await r.click('#undo')
  assert.deepEqual(await saved(r),paid)
  if(w<600){
   r.once('dialog',dialog=>dialog.accept())
   const narrowReceipt={...fixture,name:'Bench supplies',currency:'TWD',discount:0,expected:3016,
     items:[{name:'Tape',amount:3016,shares:[1,1,1]}],paid:[3016,0,0]}
   const localUpload={name:'receipt.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(narrowReceipt))}
   await r.setInputFiles('#load',localUpload)
   await r.locator('#planTitle').filter({hasText:'NT$30.16'}).waitFor()
   await r.context().grantPermissions(['clipboard-read','clipboard-write'])
   for(const mode of [2,{factor:2,includeRoot:false}]){
    await r.reload()
    await r.waitForSelector('#plan')
    await r.evaluate(enlargeText,mode)
    await r.locator('#jump').tap()
    for(const copied of [false,true]){
     if(copied){await r.locator('#copy').tap();await r.getByText('Copied',{exact:true}).waitFor()}
     const lines=await r.locator('#planTitle').evaluate(el=>{
      const value='NT$30.16',start=el.textContent.indexOf(value),end=start+value.length
      if(start<0)return null
      const range=document.createRange(),walk=document.createTreeWalker(el,NodeFilter.SHOW_TEXT)
      let node,offset=0
      while(node=walk.nextNode()){
       const next=offset+node.textContent.length
       if(start>=offset&&start<next)range.setStart(node,start-offset)
       if(end>offset&&end<=next){range.setEnd(node,end-offset);break}
       offset=next
      }
      const rects=[...range.getClientRects()].filter(rect=>rect.width>0)
      return {tops:[...new Set(rects.map(rect=>Math.round(rect.top)))],within:rects.every(rect=>rect.left>=0&&rect.right<=innerWidth)}
     })
     assert(lines&&lines.tops.length===1&&lines.within,'the complete TWD total stays readable before and after Copy at 200% text')
    }
   }
   console.log('TWD total intact before and after Copy in both 200% modes',w,h)
  }
  await r.context().close()
  await p.context().close();await q.context().close()
  console.log('OK',id)
 }
}finally{await done()}
