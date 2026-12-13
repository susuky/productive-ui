const assert=require('node:assert/strict')
require('./runner.cjs')(async({pageAt,fs})=>{
 const p=await pageAt(320,568)
 await p.context().setOffline(true)
 const picker=p.waitForEvent('filechooser')
 await p.touchscreen.tap(240,25)
 await (await picker).setFiles('input/samples/evening-shift.json')
 await p.waitForFunction(()=>document.querySelector('#message').textContent.includes('已匯入'))
 await p.waitForTimeout(200)
 await p.screenshot({path:'output/final-arrival.png'})
 const out=[]
 const steps=[[145,451,'note','\n已補齊'],[260,325,'完成'],[155,513,'save'],[253,513,'next']]
 for(const [x,y,target,s] of steps) {
  const before=await p.evaluate(([x,y])=>{
    const node=document.elementFromPoint(x,y)
    return {hit: node.closest('button')?.id||node.id||node.value,scrollY}
  },[x,y])
  assert.equal(before.hit,target)
  assert.equal(before.scrollY,0)
  await p.touchscreen.tap(x,y)
  if(s)await p.keyboard.insertText(s)
  const after=await p.evaluate(()=>({focus:document.activeElement.id||document.activeElement.name,
     room:document.querySelector('#room').getAttribute('aria-label'),
     status:document.querySelector('input:checked').value,
     note:document.querySelector('#note').value,
     message:document.querySelector('#message').textContent,scrollY}))
  out.push({x,y,before,after})
  assert.equal(after.scrollY,0)
  if(target==='save') {
    assert.equal(after.status,'完成')
    assert.equal(after.note,'茶水櫃少一個杯子\n請晚班補上\n已補齊')
    await p.waitForTimeout(180)
    await p.screenshot({path:'output/final-saved.png'})
  }
 }
 assert.equal(out.at(-1).after.room,'3F 301')
 fs.writeFileSync('output/touch-result.json',JSON.stringify(out,null,2))
 await p.waitForTimeout(180)
 await p.screenshot({path:'output/final-next.png'})
 await p.touchscreen.tap(177,26)
 assert.equal(await p.locator('#room').getAttribute('aria-label'),'3F 交誼廳')
 assert.equal(await p.locator('#note').inputValue(),'茶水櫃少一個杯子\n請晚班補上')
 console.log('PASS offline touch import, note, done, save, next, undo from another room. No scrolling or retry.')
 await p.close()
 const d=await pageAt(1280,720)
 await d.screenshot({path:'output/final-desktop.png'})
 await d.close()
})
