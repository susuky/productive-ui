import {run,shot,input,tap,choose,row} from './driver.mjs'
await run(async start=>{
 for(const w of [1440,320,390]) {
  const p=await start(w)
  const prefix=(process.argv[2]||'v1')+'-'+w
  await shot(p,prefix+'-init')
  if(w===1440) {
    await p.keyboard.press('Tab')
    for(let t=0;t<20 && await p.evaluate(()=>document.activeElement.id!=='receiptSearch');t++) await p.keyboard.press('Tab')
    console.log('focus',await p.evaluate(()=>document.activeElement.id))
    await p.keyboard.type('903')
    await p.keyboard.press('Enter')
    await p.keyboard.type('Ari')
    await p.keyboard.press('ArrowDown')
    await p.keyboard.press('ArrowDown')
    await p.keyboard.press('Enter')
    console.log('focus',await p.evaluate(()=>document.activeElement.id))
    await p.keyboard.type('155.24')
  } else {
    await choose(p,'PAY-903')
    await choose(p,'INV-2403')
    await input(p,'amount','155.24')
  }
  await shot(p,prefix+'-selected')
  if(w===1440) await p.keyboard.press('Enter')
  else await tap(p,'#allocate')
  console.log('notice',await p.locator('#notice').textContent(),'geometry',await p.evaluate(()=>[innerHeight,document.body.scrollHeight,document.querySelector('.list').clientHeight]))
  await shot(p,prefix+'-done')
  await p.close()
 }
})
