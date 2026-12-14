import {serve} from './host.mjs'
import assert from 'node:assert/strict'
await serve('site',async open=>{
 const p=await open(320,'app/#fixtures/workshop.sqlite')
 await p.waitForSelector('#result td')
 await p.evaluate(()=>{
  const real=IDBDatabase.prototype.transaction
  IDBDatabase.prototype.transaction=function(...args){
   const tx=real.apply(this,args)
   if(args[1]==='readwrite')queueMicrotask(()=>tx.abort())
   return tx
  }
  window.restoreWrites=()=>IDBDatabase.prototype.transaction=real
 })
 await p.fill('#editor','select * from workshops')
 await p.waitForSelector('#retry')
 await p.shot('storage-error')
 await p.evaluate(()=>window.restoreWrites())
 await p.tap('#retry')
 await p.waitForFunction(()=>document.querySelector('#persistence').textContent.includes('Saved locally'))
 await p.reload()
 await p.waitForSelector('#db-name.ready')
 assert.equal(await p.locator('#editor').evaluate(el=>el.value),'select * from workshops')
 await p.tap('#execute')
 assert.equal(await p.locator('#result tbody tr').count(),5)
 await p.shot('storage-retry')
 console.log('IndexedDB aborted writes, retry, reload and run passed')
 await p.fill('#editor',"BEGIN; UPDATE workshops SET capacity = 30 WHERE workshop_id=11; SELECT capacity FROM workshops WHERE workshop_id=11")
 await p.tap('#execute')
 assert.equal(await p.innerText('#result td'),'30')
 await p.shot('transaction')
 await p.fill('#editor','ROLLBACK; SELECT capacity FROM workshops WHERE workshop_id=11')
 await p.tap('#execute')
 assert.equal(await p.innerText('#result td'),'3')
 console.log('transaction and rollback passed')
 await p.tap('#workspace')
 await p.locator('#json-file').setInputFiles({name:"invalid.json",mimeType:"application/json",buffer:Buffer.from('{}')})
 await p.waitForSelector('#retry')
 await p.shot('bad-json')
 await p.tap('#clear-message')
 assert.equal(await p.innerText('#result td'),'3')
 console.log('failed import retains active result')
})
