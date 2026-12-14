require('./harness.cjs')(async({make,stats,read,assert,sample,fs})=>{
 for(const [w,h] of [[390,640],[320,480]]){
  const p=await make(w,h), tap=s=>p.locator(s).tap()
  try {
   const legacy=structuredClone(sample)
   legacy.asOf='2026-12-26'
   legacy.loans[0].memo='Jardín, "A"\n保留'
   legacy.assets[0].shelf=3
   legacy.members[6].group='Northbank'
   legacy.loans[0].items[0].rack='Blue'
   await tap('#filesButton')
   const upload=p.waitForEvent('filechooser')
   await tap('#importWork')
   await (await upload).setFiles({name:'calendar.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(legacy))})
   await p.locator('#files').waitFor({state:'hidden'})
   assert.deepEqual(await read(p),legacy)
   await tap('#newLoan')
   await tap('#results [data-id="M-001"]')
   await tap('#results [data-id="T-003"]')
   await tap('#reviewTools')
   assert.equal(await p.locator('#borrowed').inputValue(),'2026-12-26')
   assert.equal(await p.locator('#due').inputValue(),'2027-01-02')
   await p.locator('#due').tap({position:{x:18,y:20}})
   await p.keyboard.press('ArrowRight')
   await p.keyboard.type('13')
   console.log('due after tap',w,await p.locator('#due').inputValue())
   assert.equal(await p.locator('#due').inputValue(),'2027-01-13')
   await tap('#submitLoan')
   await p.reload()
   const lent=await read(p)
   assert.equal(lent.loans[0].dueOn,'2027-01-13')
   await tap('#loans button[aria-label*="T-003"]')
   assert.equal((await read(p)).loans[0].items[0].returnedOn,'2026-12-26')
   await tap('#undo')
   await tap('#undo')
   assert.deepEqual(await read(p),legacy)
   console.log('alternate asOf, year boundary, touch date field, nested user fields passed',await stats(p))
  } catch(e) {
    await p.screenshot({path:'output/date-failure.png'})
    throw e
  }
 }
})
