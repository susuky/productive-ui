import {run,shot,input,tap,row,assert,writeFile,report} from './driver.mjs'
const results=[]
const prefix=process.argv[2]||'gesture'
async function swipe(page,box) {
  const client=await page.context().newCDPSession(page)
  const x=Math.floor(box.x+box.width/2), y0=box.y+box.height-12
  for(let i=0;i<=8;i++) {
    const y=Math.round(y0-i*(box.height-30)/8)
    await client.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x,y,id:1}]})
    await page.waitForTimeout(16)
  }
  await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  await page.waitForTimeout(360)
  await client.detach()
}
async function last(page,s,id) {
  const list=page.locator('#'+s+'List'), item=page.locator(row(id))
  const box=await list.boundingBox()
  const before=await list.evaluate(el=>el.scrollTop)
  for(let i=0;i<3;i++) {
    const b=await item.boundingBox()
    if(b.y+b.height<=box.y+box.height+1)break
    await swipe(page,box)
  }
  const b=await item.boundingBox(), after=await list.evaluate(el=>el.scrollTop)
  assert.ok(b.y>=box.y && b.y+b.height<=box.y+box.height+1)
  const entry={width:page.viewportSize().width,id,before,after,top:b.y,bottom:b.y+b.height,viewBottom:box.y+box.height}
  results.push(entry)
  console.log(entry)
  await shot(page,prefix+'-'+page.viewportSize().width+'-'+s)
  await page.touchscreen.tap(Math.round(b.x+30),Math.round(b.y+b.height/2))
}
await run(async start=>{
  for(const width of [320,390]){
    const p=await start(width)
    await last(p,'receipt','PAY-906')
    await last(p,'invoice','INV-2405')
    await input(p,'amount','.01')
    const button=p.locator('#allocate')
    for (const side of [0,1]) {
      if(side)await input(p,'amount','124.99')
      const b=await button.boundingBox()
      await p.touchscreen.tap(Math.round(side?b.x+b.width-6:b.x+6),Math.round(b.y+b.height/2))
      assert.equal(await p.locator('#count').textContent(),String(side+1))
    }
    assert.match(await p.locator('#tab-receipt').textContent(),/\$0\.00 available/)
    assert.match(await p.locator('#tab-invoice').textContent(),/\$0\.00 owed/)
    await p.reload();await p.waitForSelector('#undo:enabled')
    await tap(p,'#undo')
    assert.match(await p.locator('#tab-receipt').textContent(),/124\.99/)
    await input(p,'amount','12.3')
    await input(p,'receiptSearch','North')
    await tap(p,row('PAY-901'))
    assert.equal(await p.locator('#amount').inputValue(),'')
    await input(p,'receiptSearch','906')
    await tap(p,row('PAY-906'))
    assert.equal(await p.locator('#amount').inputValue(),'12.3')
    await p.reload();await p.waitForSelector('#undo:enabled')
    assert.equal(await p.locator('#amount').inputValue(),'12.3')
    console.log(width,'Both touch edges, full allocation, exact undo and pair-specific draft reload passed')
    await shot(p,prefix+'-'+width+'-restored')
    await p.context().close()
  }
})
await writeFile('output/'+prefix+'.json',JSON.stringify({results,...report},null,2))
