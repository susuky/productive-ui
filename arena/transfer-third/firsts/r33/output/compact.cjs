const {run, assert, load, shot, state, sample} = require('./browser.cjs')
const stage = process.argv[2]
run(async pageFor => {
  const p = await pageFor(360,640)
  await load(p)
  await p.locator('#note').tap()
  await p.locator('#note').fill('補好了\n還缺一個枕頭\n晚班備註')
  for (const [width,height] of [[360,370],[320,300],[390,420]]) {
    await p.setViewportSize({width,height})
    await shot(p,stage+'-keyboard-'+height)
    console.log(height,'focus and actions',await p.evaluate(()=>[document.activeElement.id, ...['#room','#note','#save'].map(q=>{const r=document.querySelector(q).getBoundingClientRect();return [r.y,r.bottom]})]))
  }
  await p.setViewportSize({width:320,height:300})
  await p.tap('#save')
  console.log('after keyboard save',await p.textContent('#message'),await p.evaluate(()=>window.scrollY))
  await shot(p,stage+'-keyboard-after')
  await p.setViewportSize({width:320,height:568})
  await shot(p,stage+'-after-expand')
  assert.equal((await state(p)).rooms.at(-1).note,'補好了\n還缺一個枕頭\n晚班備註')
  await p.close()
}).catch(err=>{console.error(err);process.exitCode=1})
