require('./browser.cjs')(async (open,a)=>{
  const key='meter-log-v1'
  const mid='Meter-2026-X000001'
  const stored = JSON.stringify({
    meters:[{id:mid,name:'South annex'},{id:'Meter-2026-X000002',name:'South annex'}],
    readings:Array.from({length:121},(_,i)=>({
      id:'row '+i,meterId:mid,at:new Date(Date.UTC(2025,1,i+1,8)).toISOString().slice(0,16),
      kWh:150000.015+i*10,note:i===50?'長文字'.repeat(12):''
    })).reverse()
  })
  for(const width of [1280,320,390]) {
    const p=await open(width,width===320?568:800)
    await p.evaluate(([k,v])=>localStorage.setItem(k,v),[key,stored])
    await p.reload()
    await p.context().setOffline(true)
    a.equal(await p.locator('tbody tr').count(),121)
    a.equal(await p.evaluate(k=>localStorage.getItem(k),key),stored)
    a.equal(await p.locator('#meterCode').innerText(),mid)
    a.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
    await p.locator('tbody tr').nth(58).scrollIntoViewIfNeeded()
    a.ok(Math.abs((await p.locator('thead').boundingBox()).y)<2)
    const target=p.locator('tbody tr').nth(58).locator('.editButton')
    await target.focus()
    await p.keyboard.press('Enter')
    a.equal(await p.locator('#total').inputValue(),'150620.015')
    await p.fill('#total','150627.016')
    await p.locator('#editor .primary').focus()
    await p.keyboard.press('Enter')
    a.equal(await p.locator('tbody tr').nth(58).locator('.usage strong').innerText(),'17.001')
    a.equal(await p.locator('tbody tr').nth(57).locator('.usage strong').innerText(),'2.999')
    const current=await p.locator('tbody tr').nth(58).boundingBox()
    a.ok(current.y>=35)
    await p.click('#revert')
    a.equal(await p.evaluate(k=>localStorage.getItem(k),key),stored)
    await p.locator('#flags').click()
    a.equal(await p.locator('tbody tr').count(),0)
    await p.click('#showAll')
    a.equal(await p.locator('tbody tr').count(),121)
    await p.locator('#meter').focus()
    await p.keyboard.press('ArrowDown')
    await p.keyboard.press('Enter')
    a.equal(await p.locator('#meterCode').innerText(),'Meter-2026-X000002')
    a.equal(await p.locator('tbody tr').count(),0)
    await p.close()
    console.log('PASS',width,'existing log, 121 records, long shared meter names + IDs, sticky headings, offline edits, restore and keyboard switch')
  }
})
