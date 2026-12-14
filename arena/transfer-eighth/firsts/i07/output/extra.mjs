import {open,done,snap,source} from './base.mjs'
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs'
import assert from 'node:assert/strict'
const tag=process.argv[2]||'extra'
let p
const key=k=>p.keyboard.press(k)
const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('cue-desk:/rehearsal/')))
try{
 p=await open(1440)
 await p.keyboard.down('g')
 await p.keyboard.down('g')
 await p.keyboard.up('g')
 assert.deepEqual((await read()).calledCueIds,['C-001'])
 await key('Control+z')
 const origin=await p.locator('#go').boundingBox()
 for(const [i,c] of source.cues.entries()){
   assert.equal((await read()).nextCueId,c.id)
   assert.equal(await p.locator('#standby h2').textContent(),c.department+' '+c.number)
   assert.deepEqual(await p.locator('#go').boundingBox(),origin)
   await key('g')
 }
 assert.equal((await read()).nextCueId,null)
 assert.deepEqual((await read()).calledCueIds,source.cues.map(c=>c.id))
 await key('g')
 assert.equal((await read()).history.length,24)
 await key('Control+z')
 assert.equal((await read()).nextCueId,'C-024')
 console.log('24 calls, no held-key duplicate, end + Undo, fixed button OK')
 await p.evaluate(()=>{
   const set=Storage.prototype.setItem
   Storage.prototype.setItem=function(...args){Storage.prototype.setItem=set;throw new DOMException("Quota exceeded","QuotaExceededError")}
 })
 await key('g')
 await p.waitForSelector('#retry')
 assert.equal((await read()).nextCueId,'C-024')
 assert.equal(await p.locator('#saved').textContent(),'Unsaved')
 await p.locator('#retry').click()
 assert.equal((await read()).nextCueId,null)
 console.log('Injected failed write: recovered correct position on Retry')
 await p.context().close()
 for(const width of [320,390]){
   p=await open(width)
   await p.tap('#go')
   await p.tap('#view')
   await p.tap('[data-next="C-001"]')
   await p.tap('#go')
   assert.deepEqual((await read()).calledCueIds,['C-001'])
   await p.tap('#undo')
   assert.deepEqual((await read()).calledCueIds,['C-001'])
   await p.tap('#undo')
   assert.equal((await read()).nextCueId,'C-002')
   await p.tap('#standby button')
   await p.tap('#edit .primary')
   await p.tap('#redo')
   assert.equal((await read()).nextCueId,'C-001')
   console.log(width,'re-call + Undo retains called state; unchanged Save retained redo')
   await p.tap('#view')
   await p.tap('#find')
   await p.keyboard.type('gzzzz')
   assert(await p.locator('#empty').isVisible())
   await p.tap('#reset')
   await p.tap('#return')
   for(const mode of [2,{factor:2,includeRoot:false}]){
     await p.evaluate(enlargeText,mode)
     assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
     await p.tap('#go')
     await p.evaluate(restoreText)
     await p.tap('#standby button')
     await p.evaluate(enlargeText,mode)
     await p.tap('#note')
     await p.keyboard.insertText(' Edited G')
     await p.tap('#edit .primary')
     await p.evaluate(restoreText)
     const show=await read()
     assert(show.cues.find(c=>c.id===show.nextCueId).note.includes(' Edited G'))
   }
   console.log(width,'empty results, reset, both enlarged modes: call, edit and save OK')
   await p.context().close()
 }
}catch(e){
 console.error(e)
 if(p&&!p.isClosed())await snap(p,tag+'-failure')
 process.exitCode=1
}finally{await done()}
