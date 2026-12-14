import {run} from './session.mjs'
import assert from 'node:assert/strict'
let data, key
await run('input/product', async session=>{
 const {p,act}=await session(320,480,'/library/')
 await act('#newLoan');await p.fill('#find','M-008');await act('.option')
 await p.fill('#find','T-003');await act('.option');await act('#review')
 await p.fill('#note','週日歸還。');await act('#submitLoan')
 await p.waitForSelector('[data-loan=L-009]')
 ;[key,data]=await p.evaluate(()=>[localStorage.key(0),localStorage.getItem(localStorage.key(0))])
 console.log(new Date(),'Original save',key)
})
await run('site',async session=>{
 const {p,act,snap}=await session(320,480,'/library/')
 await p.evaluate(([k,v])=>localStorage.setItem(k,v),[key,data]);await p.reload()
 assert.equal(await p.locator('[data-loan=L-009] .note').innerText(),'週日歸還。')
 assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),data)
 await snap('reopened-original')
 await act('#undo');await p.waitForSelector('#undo:disabled')
 assert.equal(await p.locator('[data-loan=L-009]').count(),0)
 await p.selectOption('#status','late')
 assert.equal(await p.locator('#loans tr').count(),2)
 await p.fill('#search','no-match');await act('#reset');assert.equal(await p.locator('#loans tr').count(),8)
 console.log(new Date(),'Original save and Undo re-opened, overdue and empty-result reset passed')
})
