import {run,activate,select,type,state,shot} from './base.mjs'
import assert from 'node:assert/strict'
await run(async fresh=>{
 const p=await fresh(1440),url=p.url(),ctx=p.context()
 await select(p,'PAY-904','INV-2404')
 await type(p,'#amount','338.75')
 await p.keyboard.press('Enter')
 await p.close()
 const q=await ctx.newPage()
 await q.goto(url)
 await q.waitForSelector('.row')
 assert.deepEqual((await state(q)).allocations,[{receiptId:'PAY-904',invoiceId:'INV-2404',amountCents:33875}])
 await activate(q,'#back')
 assert.deepEqual((await state(q)).allocations,[])
 await shot(q,'closed-reopened')
 console.log('Closed first tab, opened new tab, recovered exactly $338.75 and undid it.')
 await activate(q,'#files')
 for(const file of ['release-invalid.json','release-transfer.json']){
  const wait=q.waitForEvent('filechooser')
  await activate(q,'#import')
  await (await wait).setFiles('output/'+file)
  if(file.includes('invalid'))await q.locator('#fileNotice').waitFor()
  else{
   await q.locator('#confirm').waitFor()
   await activate(q,'#confirm')
  }
 }
 assert.equal((await state(q)).allocations.length,4)
 console.log('Retried invalid JSON with the real download and restored all four matches.')
 await ctx.close()
})
