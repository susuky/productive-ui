import {open,root,close,issues} from './lab.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const data=JSON.parse(fs.readFileSync('input/show.json'))
try{
 await Promise.all([[1440,900],[390,640],[320,480]].map(async([w,h])=>{
 const p=await open(w,h)
 await p.goto(root);await p.waitForSelector('#editNext')
 await p.evaluate(()=>document.fonts.ready)
 const mobile=w<600
 const press=async()=>mobile?await p.tap('#go'):await p.keyboard.press('Space')
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('cue-desk:/preview/')).data)
 const long=[],hidden=[],wrapped=[],hitBox=await p.locator('#go').boundingBox()
 for(const [i,c] of data.cues.entries()){
  assert.deepEqual((await state()).cues,data.cues)
  assert.equal((await state()).nextCueId,c.id)
  assert.equal(await p.locator('.identity .cue span').innerText(),c.department+' '+c.number)
  assert.deepEqual(await p.locator('.followingRow .cue span').allTextContents(),data.cues.slice(i+1,i+3).map(x=>x.department+' '+x.number))
  const box=await p.locator('#go').boundingBox()
  assert.deepEqual(box,hitBox)
  const layout=await p.evaluate(()=>{
    const $=s=>document.querySelector(s)
    const el=$('#run'),cue=$('.identity .cue span')
    return {scroll:el.scrollHeight-el.clientHeight,wrap:cue.clientHeight>parseFloat(getComputedStyle(cue).fontSize)*1.15,cut:$('.followingRow')?.getBoundingClientRect().bottom-el.getBoundingClientRect().bottom}
  })
  if(layout.scroll>0)long.push([c.id,layout.scroll])
  if(layout.wrap)wrapped.push(c.id)
  if(layout.cut>1)hidden.push([c.id,layout.cut])
  await press()
 }
 const final=await state()
 assert.equal(final.nextCueId,null)
 assert.deepEqual(final.calledCueIds,data.cues.map(c=>c.id))
 console.log(w,'24/24 ordered calls PASS. GO stable',hitBox,'active cue label wraps',wrapped,'first following cut',hidden,'full run pane scroll amount',long)
 if(mobile){await p.tap('#undo');await p.tap('#switchView');await p.tap('#search')}
 else await p.keyboard.press('/')
 await p.keyboard.type('LX 12')
 assert.deepEqual(await p.locator('.row').evaluateAll(els=>els.map(el=>el.dataset.id)),['C-016'])
 console.log(w,'exact LX 12, no SND or 12.5 match')
 }))
 console.log('runtime errors / outside requests',issues)
}finally{await close()}
