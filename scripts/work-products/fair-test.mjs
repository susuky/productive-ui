import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import vm from 'node:vm'
import {work,open,audit,done,download} from './helpers.mjs'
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
 for(const [w,h] of [[1440,900],[390,844],[320,568],[390,610]]){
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
  await p.context().close();await q.context().close()
  console.log('OK',id)
 }
}finally{await done()}
