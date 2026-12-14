import {lab} from './lab.mjs'
import assert from 'node:assert/strict'
await lab(async(root,make)=>{
 for(const [w,h] of [[1440,900],[320,480],[390,640]]){
   const {p,go,c,metrics}=await make(w,h)
   await p.goto(root+'site/#fixtures/workshop.sqlite')
   await p.waitForSelector('.grid:not([inert])')
   const active=()=>p.evaluate(()=>document.activeElement.id)
   const key=k=>p.keyboard.press(k)
   const tabTo=async id=>{
    const sequence=[]
    for(let i=0;i<25;i++){
     let current=await active()
     sequence.push(current)
     if(current===id)break
     await key(current==='editor'?'Escape':'Tab')
    }
    console.log(sequence.join(' > '))
    assert.equal(await active(),id)
   }
   if(w===1440) {
    await tabTo('save-query');await key('Enter')
    assert.equal(await active(),'query-name')
    await p.keyboard.type('Alphabetical')
    await key('Tab')
    await p.keyboard.type('Two lines');await key('Enter');await p.keyboard.type('Keep order')
    await tabTo('submit-query');await key('Enter')
    await tabTo('editor');await key('Control+Enter')
    assert.equal(await p.locator('#result tbody tr').count(),8)
    await tabTo('files');await key('Enter')
    await tabTo('export-workspace');await key('Escape')
    assert.equal(await active(),'files')
    console.log('Keyboard navigation passed',await metrics())
   }else{
    const edge=async s=>{
      const loc=p.locator(s)
      const box=await loc.boundingBox()
      await loc.tap({position:{x:box.width-5,y:box.height-5}})
    }
    await edge('#save-query')
    await p.locator('#query-name').fill('Booking roster')
    await edge('#submit-query')
    await edge('#switch-query')
    assert.equal(await p.locator('.query-item strong').innerText(),'Booking roster')
    await edge('.query-item')
    await edge('#query-menu')
    await edge('#delete-query')
    await edge('#undo')
    assert.equal(await p.locator('#mobile-title').innerText(),'Booking roster')
    console.log('Touch near control edges passed',await metrics())
   }
   await c.close()
 }
})
